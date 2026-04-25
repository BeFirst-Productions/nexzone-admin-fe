import { Button, Card, CardBody, Col, Row, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import PageMetaData from "@/components/PageTitle";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { deleteProduct, getCategories, getProducts } from "@/api/apis";
import DeleteConfrimModal from "../../Common/DeleteConfrimModal";
import { toast } from "react-toastify";

const ProductCard = ({ product, onDelete, onEdit, onView }) => {
  const { name, images, image: singleImage, shortDescription, description, excerpt, category, price } = product;

  // Robust image selection handling both string arrays and object arrays
  let displayImage = '';
  if (images && images.length > 0) {
    const firstImg = images[0];
    displayImage = typeof firstImg === 'string' ? firstImg : (firstImg?.url || '');
  } else {
    displayImage = singleImage || '';
  }

  // Robust description selection
  const rawDescription = shortDescription || excerpt || description || '';
  const cleanDescription = (rawDescription || '').replace(/<[^>]*>?/gm, ''); // Remove HTML tags

  return (
    <Card className="h-100 shadow-sm border-0">
      <CardBody>
        <div className="text-center">
          {/* Image */}
          <div className="position-relative">
            <img
              src={displayImage}
              alt={name}
              className="img-fluid rounded mb-3"
              style={{ height: 180, objectFit: "cover", width: "100%" }}
              onError={(e) => { e.target.src = 'https://placehold.co/600x400?text=No+Image'; }}
            />

            {/* Category Watermark */}
            {category && (
              <span
                className="badge bg-primary position-absolute"
                style={{ top: 10, right: 10, padding: "8px 12px" }}
              >
                {typeof category === 'object' && category?.name ? category.name : (typeof category === 'string' ? category : "Category")}
              </span>
            )}
          </div>

          {/* Title */}
          <h4 className="fs-18 mt-2 fw-semibold text-truncate">{name}</h4>

          {/* Price */}
          <div className="text-primary fw-bold mb-2">
            AED {price || 0}
          </div>

          {/* Short Description */}
          <p className="text-muted" style={{ minHeight: 60, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {cleanDescription}
          </p>

          {/* Action Buttons */}
          <div className="d-flex justify-content-center gap-2 mt-2">
            <Button
              variant="outline-info"
              size="sm"
              className="px-3 py-2"
              onClick={() => onView(product)}
            >
              <IconifyIcon icon="mdi:eye-outline" className="fs-20" />
            </Button>

            <Button
              variant="outline-primary"
              size="sm"
              className="px-3 py-2"
              onClick={() => onEdit(product)}
            >
              <IconifyIcon icon="bx:edit" className="fs-20" />
            </Button>

            <Button
              variant="outline-danger"
              size="sm"
              className="px-3 py-2"
              onClick={() => onDelete(product)}
            >
              <IconifyIcon icon="bx:trash" className="fs-20" />
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

const Products = () => {
  const [productData, setProductData] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const [deleteModal, setDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
const [categories, setCategories] = useState([]); // Dynamic list from API

  // Function to transform your flat API data into Parent-Child structure
  const fetchCategories = async () => {
    try {
      const response = await getCategories(); // Make sure this API call is imported
      const rawData = response.data || [];
      
      // Separate parents (null) from children (not null)
      const mainCategories = rawData.filter(cat => cat.parent === null);
      const subCategories = rawData.filter(cat => cat.parent !== null);

      // Link children to their parents
      const structured = mainCategories.map(parent => ({
        ...parent,
        children: subCategories.filter(child => child.parent._id === parent._id)
      }));

      setCategories(structured);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  // Add this to your useEffect section to load categories once on mount
  useEffect(() => {
    fetchCategories();
  }, []);
  const navigate = useNavigate();


  const fetchProducts = async () => {
    setLoading(true);
    try {
      let query = `?page=${page}&limit=8`;
      if (categoryFilter !== "all") {
        query += `&category=${encodeURIComponent(categoryFilter)}`;
      }

      const response = await getProducts(query);

      if (response?.success) {
        // Handle cases where data might be under 'data' or 'products'
        const list = response.data || response.products || [];
        setProductData(Array.isArray(list) ? list : []);
        setTotalPages(response.totalPages || 1);
        setTotalCount(response.totalCount || response.total || list.length);
      } else {
        // Fallback for direct array response
        if (Array.isArray(response)) {
          setProductData(response);
          setTotalPages(1);
          setTotalCount(response.length);
        } else if (response?.data && Array.isArray(response.data)) {
          setProductData(response.data);
          setTotalPages(response.totalPages || 1);
          setTotalCount(response.totalCount || response.total || response.data.length);
        } else {
          setProductData([]);
          console.warn("API was not successful:", response);
        }
      }
    } catch (err) {
      console.error("Error fetching products:", err);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, categoryFilter]);

  const handleDeleteClick = (product) => {
    setDeleteModal(true);
    setSelectedProduct({ ...product, title: product.name });
  };

  const confirmDelete = async () => {
    try {
      setIsDeleting(true);
      const res = await deleteProduct(selectedProduct._id);
      if (res.success) {
        toast.success(res.message || "Product deleted successfully");
        setDeleteModal(false);
        fetchProducts(); // Refresh list after closing
      } else {
        toast.error(res.message || "Failed to delete product");
      }
    } catch (err) {
      console.error("Delete failed:", err);
      const errorMsg = err?.message || err?.error || "Failed to delete product";
      toast.error(errorMsg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <PageMetaData title="Products List" />

      {/* Header Section */}
     {/* Replace the old header/button area with this */}
<div className="d-flex justify-content-between align-items-center mb-3">
  <div>
    <PageBreadcrumb subName="Ecommerce" title="Products" />
    <p className="text-muted mb-0 fw-medium">Total Products: {totalCount}</p>
  </div>

 <div className="d-flex gap-2 align-items-center">
  {/* Add a descriptive label */}
  <span className="text-muted fw-semibold d-none d-sm-inline">Filter By:</span>
  
  <div className="position-relative">
    {/* I added a filter icon wrapper if you want to get fancy, 
        but a simple Form.Select with a default label works best */}
    <Form.Select 
      className="w-auto border-primary-subtle" 
      style={{ minWidth: '220px'}}
      value={categoryFilter}
      onChange={(e) => {
        setCategoryFilter(e.target.value);
        setPage(1);
      }}
    >
      <option value="all">🔍 All Categories</option>
      {categories.map((parent) => (
        <optgroup key={parent._id} label={parent.name.toUpperCase()}>
          <option value={parent._id}>All {parent.name}</option>
          {parent.children.map((child) => (
            <option key={child._id} value={child._id}>
               ↳ {child.name}
            </option>
          ))}
        </optgroup>
      ))}
    </Form.Select>
  </div>

  <Button variant="primary" size="sm" onClick={() => navigate("/product/add-product")}>
    <IconifyIcon icon="bx:plus" className="me-1" /> Add Product
  </Button>
</div>
</div>

      {/* CATEGORY FILTER */}
      {/* CATEGORY FILTER - Commented out as requested
      <div className="mb-4">
        <label className="form-label fw-bold fs-6">Filter by Category</label>
        <div className="d-flex gap-2 flex-wrap mt-2">
          {categories.map((cat) => (
            <span
              key={cat}
              className={`badge rounded-pill px-3 py-2 cursor-pointer ${cat === categoryFilter ? "bg-primary text-white" : "bg-light text-dark border"
                }`}
              style={{ fontSize: "14px", cursor: "pointer" }}
              onClick={() => {
                setCategoryFilter(cat);
                setPage(1);
              }}
            >
              {cat === "all" ? "All" : cat}
            </span>
          ))}
        </div>
      </div>
      */}

      {/* PRODUCT LIST */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <Row className="row-cols-1 row-cols-md-2 row-cols-xl-4 gx-3">
          {productData.length > 0 ? (
            productData.map((product) => (
              <Col key={product._id} className="mb-3">
                <ProductCard
                  product={product}
                  onDelete={handleDeleteClick}
                  onEdit={(p) => navigate(`/product/add-product`, { state: { product: p } })}
                  onView={(p) => navigate(`/products/details/${p._id}`)}
                />
              </Col>
            ))
          ) : (
            <Col xs={12} className="text-center py-5">
              <p className="fs-5 fw-medium text-muted">No Products Found</p>
            </Col>
          )}
        </Row>
      )}

      {/* PAGINATION */}
      {!loading && productData.length > 0 && (
        <div className="d-flex justify-content-center mt-4">
          <ul className="pagination">
            <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage(page - 1)}>Previous</button>
            </li>

            {Array.from({ length: totalPages }, (_, i) => (
              <li className={`page-item ${page === i + 1 ? "active" : ""}`} key={i}>
                <button className="page-link" onClick={() => setPage(i + 1)}>
                  {i + 1}
                </button>
              </li>
            ))}

            <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage(page + 1)}>Next</button>
            </li>
          </ul>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteModal && (
        <DeleteConfrimModal
          confirmDelete={confirmDelete}
          isDeleting={isDeleting}
          handleModal={() => setDeleteModal(false)}
          blogToDelete={selectedProduct}
        />
      )}
    </>
  );
};

export default Products;
