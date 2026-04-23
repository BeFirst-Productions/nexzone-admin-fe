import { useState, useEffect } from 'react';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { Button, Modal, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { deleteCategory, updateCategory } from '@/api/apis';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';

const CategoriesListView = ({ categories, onCategoryUpdated, allCategories, isDraggable, onDragEnd }) => {
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [currentCategory, setCurrentCategory] = useState(null);
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Handle edit button click
    const handleEditClick = (category) => {
        setCurrentCategory({
            ...category,
            parent: category.parent?._id || category.parent || ''
        });
        setShowEditModal(true);
    };

    // Handle delete button click
    const handleDeleteClick = (category) => {
        setCategoryToDelete(category);
        setShowDeleteConfirm(true);
    };

    // Confirm delete action
    const confirmDelete = async () => {
        setIsDeleting(true);
        try {
            const response = await deleteCategory(categoryToDelete._id);

            if (response?.success) {
                toast.success(response.message || 'Category deleted successfully');
                if (onCategoryUpdated) onCategoryUpdated();
            } else {
                toast.error(response?.message || 'Failed to delete category');
            }
        } catch (error) {
            console.error('Delete error:', error);
            toast.error(error.message || 'An error occurred while deleting');
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        let newSlug = currentCategory.slug;
        if (name === 'name') {
            newSlug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        }
        setCurrentCategory(prev => ({
            ...prev,
            [name]: name === 'code' ? value.toUpperCase() : value,
            ...(name === 'name' ? { slug: newSlug } : {})
        }));
    };

    // Save edited category
    const handleSaveChanges = async () => {
        const name = currentCategory.name.trim();
        const code = currentCategory.code?.trim();

        if (!name) {
            toast.error('Category name is required');
            return;
        }

        // Duplicate Check (excluding itself)
        const isDuplicateName = allCategories.some(cat =>
            cat._id !== currentCategory._id &&
            cat.name.toLowerCase() === name.toLowerCase() &&
            (!!cat.parent === !!currentCategory.parent)
        );

        if (isDuplicateName) {
            toast.error('A category with this name already exists in this level');
            return;
        }

        // Check if renaming subcategory to an existing main category name
        if (currentCategory.parent) {
            const existsAsMain = allCategories.some(cat =>
                !cat.parent &&
                cat.name.toLowerCase() === name.toLowerCase()
            );
            if (existsAsMain) {
                toast.error('A main category with this name already exists');
                return;
            }
        }

        // Code is now optional as backend will auto-generate it if missing
        // but we can still keep a soft check if desired. 
        // For now, let's allow it to be empty.

        setIsSaving(true);
        try {
            const dataToSubmit = {
                name,
                slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
            };
            if (currentCategory.parent) {
                dataToSubmit.parent = currentCategory.parent;
            } else {
                dataToSubmit.parent = null;
            }

            const response = await updateCategory(currentCategory._id, dataToSubmit);
            if (response?.success) {
                toast.success(response.message || 'Category updated successfully');
                if (onCategoryUpdated) onCategoryUpdated();
            }
            setShowEditModal(false);
        } catch (error) {
            console.error('Update error:', error);
            toast.error(error.message || 'An error occurred while updating');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <div className="table-responsive table-centered text-nowrap">
                <table className="table mb-0">
                    <thead className="table-light">
                        <tr>
                            {isDraggable && <th style={{ width: '40px' }}></th>}
                            <th style={{ width: '80px' }}>Order</th>
                            <th>Name</th>
                            <th>Code</th>
                            <th>Parent Category</th>
                            <th>Route Name</th>
                            <th>Created At</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    {(() => {
                        if (!categories || categories.length === 0) {
                            return (
                                <tbody>
                                    <tr>
                                        <td colSpan={isDraggable ? "8" : "7"} className="text-center py-4">No categories found.</td>
                                    </tr>
                                </tbody>
                            );
                        }

                        let renderedIds = new Set();
                        let rows = [];

                        const mainCategories = categories.filter(c => !c.parent);
                        const subCategories = categories.filter(c => c.parent);

                        const renderCategoryRow = (category, isSub = false, index) => {
                            const orderBadge = (
                                <span className="badge bg-primary-subtle text-primary" title="Current Order">
                                    {category.order || 0}
                                </span>
                            );

                            if (isDraggable) {
                                return (
                                    <Draggable key={category._id} draggableId={category._id} index={index}>
                                        {(provided) => (
                                            <tr
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                                className={isSub ? "bg-light" : ""}
                                            >
                                                <td style={{ width: '40px' }}>
                                                    <OverlayTrigger
                                                        placement="top"
                                                        overlay={(props) => (
                                                            <Tooltip id={`drag-tooltip-${category._id}`} {...props}>
                                                                Drag to change order
                                                            </Tooltip>
                                                        )}
                                                    >
                                                        <div className="d-inline-flex align-items-center cursor-move">
                                                            <IconifyIcon icon="bx:move" className="text-muted fs-18" />
                                                        </div>
                                                    </OverlayTrigger>
                                                </td>
                                                <td>{orderBadge}</td>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        {isSub && <IconifyIcon icon="bx:subdirectory-right" className="me-2 text-muted fs-4" />}
                                                        <span className="fw-medium">{category?.name}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    {category?.code ? <span className="badge bg-light text-dark">{category?.code}</span> : '---'}
                                                </td>
                                                <td>{category?.parent?.name || '---'}</td>
                                                <td>{category?.slug}</td>
                                                <td>{category?.createdAt ? new Date(category.createdAt).toLocaleDateString() : 'N/A'}</td>
                                                <td>
                                                    <div className="d-flex gap-2">
                                                        <Button
                                                            variant="soft-danger"
                                                            size="sm"
                                                            onClick={() => handleDeleteClick(category)}
                                                            disabled={isDeleting || isSaving}
                                                        >
                                                            <IconifyIcon icon="bx:trash" className="fs-18" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </Draggable>
                                );
                            }

                            return (
                                <tr key={category._id} className={isSub ? "bg-light" : ""}>
                                    <td>{orderBadge}</td>
                                    <td>
                                        <div className="d-flex align-items-center" style={{ paddingLeft: isSub ? '1.5rem' : '0' }}>
                                            {isSub && <IconifyIcon icon="bx:subdirectory-right" className="me-2 text-muted fs-4" />}
                                            <span className="fw-medium">{category?.name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        {category?.code ? <span className="badge bg-light text-dark">{category?.code}</span> : '---'}
                                    </td>
                                    <td>{category?.parent?.name || '---'}</td>
                                    <td>{category?.slug}</td>
                                    <td>{category?.createdAt ? new Date(category.createdAt).toLocaleDateString() : 'N/A'}</td>
                                    <td>
                                        <div className="d-flex gap-2">
                                            <Button
                                                variant="soft-danger"
                                                size="sm"
                                                onClick={() => handleDeleteClick(category)}
                                                disabled={isDeleting || isSaving}
                                            >
                                                <IconifyIcon icon="bx:trash" className="fs-18" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        };

                        let rowIndex = 0;
                        mainCategories.forEach((mainCat) => {
                            rows.push(renderCategoryRow(mainCat, false, rowIndex++));
                            renderedIds.add(mainCat._id);

                            const subs = subCategories.filter(sub => (sub.parent?._id || sub.parent) === mainCat._id);
                            subs.forEach((sub) => {
                                rows.push(renderCategoryRow(sub, true, rowIndex++));
                                renderedIds.add(sub._id);
                            });
                        });

                        categories.forEach((cat) => {
                            if (!renderedIds.has(cat._id)) {
                                rows.push(renderCategoryRow(cat, !!cat.parent, rowIndex++));
                                renderedIds.add(cat._id);
                            }
                        });

                        if (isDraggable) {
                            return (
                                <DragDropContext onDragEnd={onDragEnd}>
                                    <Droppable droppableId="categories-list">
                                        {(provided) => (
                                            <tbody {...provided.droppableProps} ref={provided.innerRef}>
                                                {rows}
                                                {provided.placeholder}
                                            </tbody>
                                        )}
                                    </Droppable>
                                </DragDropContext>
                            );
                        }

                        return <tbody>{rows}</tbody>;
                    })()}
                </table>
            </div>

            {/* Edit Category Modal */}
            <Modal show={showEditModal} onHide={() => !isSaving && setShowEditModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Edit Category</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {currentCategory && (
                        <Form>
                            <Form.Group className="mb-3">
                                <Form.Label>Category Name</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="name"
                                    value={currentCategory.name}
                                    onChange={handleInputChange}
                                    required
                                />
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Parent Category</Form.Label>
                                <Form.Select
                                    name="parent"
                                    value={currentCategory.parent || ''}
                                    onChange={handleInputChange}
                                >
                                    <option value="">None (Top Level)</option>
                                    {(allCategories || []).filter(c => c._id !== currentCategory._id).map(cat => (
                                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Form>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={() => setShowEditModal(false)}
                        disabled={isSaving}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        onClick={handleSaveChanges}
                        disabled={isSaving}
                    >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal show={showDeleteConfirm} onHide={() => !isDeleting && setShowDeleteConfirm(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Delete</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    Are you sure you want to delete <strong>{categoryToDelete?.name}</strong>? This action cannot be undone.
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
                        onClick={confirmDelete}
                        disabled={isDeleting}
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default CategoriesListView;
