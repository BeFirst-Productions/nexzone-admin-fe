import { useState, useEffect } from 'react';
import { createCategory, deleteCategory, updateCategoryOrder } from '@/api/apis';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { toast } from 'react-toastify';
import {
    Button,
    Card,
    CardBody,
    Col,
    Row,
    Modal,
    Form,
    ListGroup,
    OverlayTrigger,
    Tooltip
} from 'react-bootstrap';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import CategoriesListView from './CategoriesListView';

const CategoriesList = ({ categories, onCategoryAdded }) => {
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [showSubModal, setShowSubModal] = useState(false);
    const [mainFormData, setMainFormData] = useState({ name: '' });
    const [subFormData, setSubFormData] = useState({ name: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [mainErrors, setMainErrors] = useState({});
    const [subErrors, setSubErrors] = useState({});

    const renderTooltip = (props) => (
        <Tooltip id="drag-tooltip" {...props}>
            Drag to change order
        </Tooltip>
    );

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const mainCategories = categories.filter(c => !c.parent);

    const selectedCategory =
        mainCategories.find(c => c._id === selectedCategoryId) || mainCategories[0];

    useEffect(() => {
        if (!selectedCategoryId && mainCategories.length > 0) {
            setSelectedCategoryId(mainCategories[0]._id);
        }
    }, [mainCategories, selectedCategoryId]);

    const activeSubcategories = categories.filter(
        c => (c.parent?._id || c.parent) === selectedCategory?._id
    );

    const handleOnDragEnd = async (result, type) => {
        if (!result.destination) return;

        // Ensure we work with the exact sorted order shown in the UI
        const items = type === 'main' 
            ? [...mainCategories].sort((a, b) => (b.order || 0) - (a.order || 0))
            : [...activeSubcategories].sort((a, b) => (b.order || 0) - (a.order || 0));

        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        // When dragging, we recalculate order based on the new visual position.
        // Since we want top-to-bottom to be highest order to lowest order (or vice versa),
        // we'll keep it simple: the top item gets the highest index.
        const updatedItems = items.map((item, index) => ({
            id: item._id,
            order: items.length - 1 - index // Top item gets highest order
        }));

        try {
            const res = await updateCategoryOrder(updatedItems);
            if (res?.success) {
                toast.success('Order updated successfully');
                if (onCategoryAdded) onCategoryAdded();
            }
        } catch (error) {
            toast.error(error.message || 'Error updating order');
        }
    };

    // -------------------------
    // Add Main Category
    // -------------------------
    const handleMainSubmit = async (e) => {
        e.preventDefault();
        const errors = {};
        const name = mainFormData.name.trim();

        if (!name) {
            errors.name = 'Category name is required';
        } else if (name.length < 2) {
            errors.name = 'Name must be at least 2 characters';
        } else if (categories.some(cat => cat.name.toLowerCase() === name.toLowerCase() && !cat.parent)) {
            errors.name = 'This main category already exists';
        }

        if (Object.keys(errors).length > 0) {
            setMainErrors(errors);
            return;
        }

        setMainErrors({});
        setIsSubmitting(true);
        try {
            const slug = name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)+/g, '');

            // Calculate next order (highest so it comes on top)
            const maxOrder = mainCategories.reduce((max, cat) => Math.max(max, cat.order || 0), -1);

            const res = await createCategory({
                name,
                slug,
                parent: null,
                order: maxOrder + 1
            });

            if (res?.success) {
                setMainFormData({ name: '' });
                if (onCategoryAdded) onCategoryAdded();
                toast.success('Main category added!');
            }
        } catch (error) {
            toast.error(error.message || 'Error adding category');
        } finally {
            setIsSubmitting(false);
        }
    };

    // -------------------------
    // Add Sub Category
    // -------------------------
    const handleSubSubmit = async (e) => {
        e.preventDefault();
        const errors = {};
        const name = subFormData.name.trim();

        if (!name) {
            errors.name = 'Subcategory name is required';
        } else if (categories.some(cat => !cat.parent && cat.name.toLowerCase() === name.toLowerCase())) {
            errors.name = 'A main category with this name already exists. Please use a unique name for your subcategory.';
        } else if (categories.some(cat => cat.name.toLowerCase() === name.toLowerCase() && (cat.parent?._id || cat.parent) === selectedCategory?._id)) {
            errors.name = 'This subcategory already exists in this section';
        }

        if (Object.keys(errors).length > 0) {
            setSubErrors(errors);
            return;
        }

        setSubErrors({});
        setIsSubmitting(true);
        try {
            const slug = name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)+/g, '');

            const parent = selectedCategory?._id;

            // Calculate next order for subcategory (highest so it comes on top)
            const maxSubOrder = activeSubcategories.reduce((max, cat) => Math.max(max, cat.order || 0), -1);

            const res = await createCategory({
                name,
                slug,
                parent,
                order: maxSubOrder + 1
            });

            if (res?.success) {
                setSubFormData({ name: '' });
                setShowSubModal(false);
                if (onCategoryAdded) onCategoryAdded();
                toast.success('Subcategory added!');
            }
        } catch (error) {
            toast.error(error.message || 'Error adding subcategory');
        } finally {
            setIsSubmitting(false);
        }
    };

    // -------------------------
    // Delete Main Category
    // -------------------------
    const handleDeleteMainCategory = (category) => {
        setCategoryToDelete(category);
        setShowDeleteConfirm(true);
    };

    const confirmDeleteMainCategory = async () => {
        if (!categoryToDelete) return;

        setIsDeleting(true);

        try {
            const res = await deleteCategory(categoryToDelete._id);

            if (res?.success) {
                toast.success('Category deleted successfully');

                if (onCategoryAdded) onCategoryAdded();

                if (selectedCategoryId === categoryToDelete._id) {
                    setSelectedCategoryId(null);
                }
            }
        } catch (error) {
            toast.error(error.message || 'Error deleting category');
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
            setCategoryToDelete(null);
        }
    };

    return (
        <>
            <style>
                {`
                    .category-scroll-container {
                        max-height: 700px;
                        overflow-y: auto;
                        overflow-x: auto;
                        position: relative;
                        padding-right: 5px;
                    }
                    /* Custom Scrollbar for better UX - applied to both Y and X */
                    .category-scroll-container::-webkit-scrollbar {
                        width: 8px;
                        height: 8px;
                    }
                    .category-scroll-container::-webkit-scrollbar-track {
                        background: #f8f9fa;
                        border-radius: 10px;
                    }
                    .category-scroll-container::-webkit-scrollbar-thumb {
                        background: #adb5bd;
                        border-radius: 10px;
                        border: 2px solid #f8f9fa;
                    }
                    .category-scroll-container::-webkit-scrollbar-thumb:hover {
                        background: #6c757d;
                    }
                    .cursor-move {
                        cursor: move;
                    }
                    .category-sidebar-card {
                        display: flex;
                        flex-direction: column;
                    }
                    @media (max-width: 1024px) {
                        .category-scroll-container {
                            max-height: 500px;
                        }
                    }
                `}
            </style>
            {/* Add Main Category */}
            <Row className="mb-4">
                <Col xs={12}>
                    <Card>
                        <CardBody>
                            <h5 className="mb-3">Add Main Category</h5>

                            <Form onSubmit={handleMainSubmit}>
                                <div className="d-flex gap-2 align-items-start">
                                    <div className="flex-grow-1">
                                        <Form.Control
                                            type="text"
                                            placeholder="Enter Category Name"
                                            value={mainFormData.name}
                                            onChange={(e) => {
                                                setMainFormData({ ...mainFormData, name: e.target.value });
                                                if (mainErrors.name) setMainErrors({ ...mainErrors, name: null });
                                            }}
                                            isInvalid={!!mainErrors.name}
                                        />
                                        <Form.Control.Feedback type="invalid">
                                            {mainErrors.name}
                                        </Form.Control.Feedback>
                                    </div>

                                    <Button
                                        variant="primary"
                                        type="submit"
                                        disabled={isSubmitting}
                                    >
                                        Add Category
                                    </Button>
                                </div>
                            </Form>
                        </CardBody>
                    </Card>
                </Col>
            </Row>

            <Row className="align-items-stretch gy-3 mb-5">
                {/* Main Categories Sidebar */}
                <Col md={4} lg={3} className="mb-3 mb-md-0">
                    <Card className="h-100">
                        <CardBody className="p-0">
                            <div className="p-3 border-bottom bg-light">
                                <h5 className="mb-1">Main Categories</h5>
                                <small className="text-muted">Drag <b>::</b> icon to change order</small>
                            </div>

                            <div className="category-scroll-container">
                                <DragDropContext onDragEnd={(result) => handleOnDragEnd(result, 'main')}>
                                    <Droppable droppableId="main-categories">
                                        {(provided) => (
                                            <ListGroup variant="flush" {...provided.droppableProps} ref={provided.innerRef}>
                                                {[...mainCategories].sort((a, b) => (b.order || 0) - (a.order || 0)).map((cat, index) => (
                                                    <Draggable key={cat._id} draggableId={cat._id} index={index}>
                                                        {(provided) => (
                                                            <ListGroup.Item
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                action
                                                                active={selectedCategoryId === cat._id}
                                                                onClick={() => setSelectedCategoryId(cat._id)}
                                                                className="d-flex justify-content-between align-items-center"
                                                            >
                                                                <div className="d-flex align-items-center">
                                                                    <OverlayTrigger
                                                                        placement="top"
                                                                        overlay={renderTooltip}
                                                                    >
                                                                        <div className="d-inline-flex align-items-center">
                                                                            <IconifyIcon icon="bx:move" className="me-2 text-muted cursor-move" />
                                                                        </div>
                                                                    </OverlayTrigger>
                                                                    <span
                                                                        className={`badge ${selectedCategoryId === cat._id ? 'bg-white text-primary' : 'bg-primary-subtle text-primary'} me-2`}
                                                                        title="Current Order"
                                                                    >
                                                                        {cat.order || 0}
                                                                    </span>
                                                                    <span>{cat.name}</span>
                                                                </div>

                                                                <Button
                                                                    variant="soft-danger"
                                                                    size="sm"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleDeleteMainCategory(cat);
                                                                    }}
                                                                >
                                                                    <IconifyIcon icon="bx:trash" className="fs-18" />
                                                                </Button>
                                                            </ListGroup.Item>
                                                        )}
                                                    </Draggable>
                                                ))}
                                                {provided.placeholder}
                                                {mainCategories.length === 0 && (
                                                    <div className="p-3 text-center text-muted">
                                                        No categories yet
                                                    </div>
                                                )}
                                            </ListGroup>
                                        )}
                                    </Droppable>
                                </DragDropContext>
                            </div>
                        </CardBody>
                    </Card>
                </Col>

                {/* Subcategories */}
                <Col md={8} lg={9}>
                    <Card className="h-100">
                        <CardBody>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5>
                                    Subcategories of{' '}
                                    {selectedCategory?.name || '...'}
                                </h5>

                                <Button
                                    size="sm"
                                    variant="outline-primary"
                                    disabled={!selectedCategory}
                                    onClick={() => setShowSubModal(true)}
                                >
                                    Add Subcategory
                                </Button>
                            </div>

                            <div className="category-scroll-container">
                                {selectedCategory ? (
                                    <CategoriesListView
                                        categories={[...activeSubcategories].sort((a, b) => (b.order || 0) - (a.order || 0))}
                                        onCategoryUpdated={onCategoryAdded}
                                        allCategories={categories}
                                        isDraggable={true}
                                        onDragEnd={(result) => handleOnDragEnd(result, 'sub')}
                                    />
                                ) : (
                                    <div className="text-center py-5 text-muted">
                                        Select a main category to see subcategories
                                    </div>
                                )}
                            </div>
                        </CardBody>
                    </Card>
                </Col>
            </Row>

            {/* Add Subcategory Modal */}
            <Modal show={showSubModal} onHide={() => setShowSubModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>
                        Add Subcategory under {selectedCategory?.name}
                    </Modal.Title>
                </Modal.Header>

                <Form onSubmit={handleSubSubmit}>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Subcategory Name</Form.Label>
                            <Form.Control
                                type="text"
                                value={subFormData.name}
                                onChange={(e) => {
                                    setSubFormData({
                                        ...subFormData,
                                        name: e.target.value
                                    });
                                    if (subErrors.name) setSubErrors({ ...subErrors, name: null });
                                }}
                                placeholder="Enter subcategory name"
                                isInvalid={!!subErrors.name}
                            />
                            <Form.Control.Feedback type="invalid">
                                {subErrors.name}
                            </Form.Control.Feedback>
                        </Form.Group>
                    </Modal.Body>

                    <Modal.Footer>
                        <Button
                            variant="secondary"
                            onClick={() => setShowSubModal(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="primary"
                            type="submit"
                            disabled={isSubmitting}
                        >
                            Add Subcategory
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                show={showDeleteConfirm}
                onHide={() => !isDeleting && setShowDeleteConfirm(false)}
            >
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Delete</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    Are you sure you want to delete{' '}
                    <strong>{categoryToDelete?.name}</strong>? This action cannot
                    be undone.
                </Modal.Body>

                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={() => setShowDeleteConfirm(false)}
                        disabled={isDeleting}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="danger"
                        onClick={confirmDeleteMainCategory}
                        disabled={isDeleting}
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default CategoriesList;