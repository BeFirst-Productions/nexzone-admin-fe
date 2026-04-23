import { Button, Card, CardBody, Col, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import PageBreadcrumb from "@/components/layout/PageBreadcrumb";
import PageMetaData from "@/components/PageTitle";
import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { deleteAccessory, getAccessories } from "@/api/apis";
import DeleteConfrimModal from "../../Common/DeleteConfrimModal";
import { toast } from "react-toastify";

// ─── Accessory Card ──────────────────────────────────────────────────────────
const AccessoryCard = ({ accessory, onDelete, onEdit, onView }) => {
  const { name, images, shortDescription, price } = accessory;

  let displayImage = "";
  if (images && images.length > 0) {
    const first = images[0];
    displayImage = typeof first === "string" ? first : first?.url || "";
  }

  const cleanDescription = (shortDescription || "").replace(/<[^>]*>?/gm, "");

  return (
    <Card className="h-100 shadow-sm border-0">
      <CardBody>
        <div className="text-center">
          {/* Image */}
          <img
            src={displayImage}
            alt={name}
            className="img-fluid rounded mb-3"
            style={{ height: 180, objectFit: "cover", width: "100%" }}
            onError={(e) => {
              e.target.src = "https://placehold.co/600x400?text=No+Image";
            }}
          />

          {/* Title */}
          <h4 className="fs-18 mt-2 fw-semibold text-truncate">{name}</h4>

          {/* Price */}
          <div className="text-primary fw-bold mb-2">AED {price || 0}</div>

          {/* Short Description */}
          <p
            className="text-muted"
            style={{
              minHeight: 48,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {cleanDescription}
          </p>

          {/* Actions */}
          <div className="d-flex justify-content-center gap-2 mt-2">
            <Button
              variant="outline-info"
              size="sm"
              className="px-3 py-2"
              onClick={() => onView(accessory)}
            >
              <IconifyIcon icon="mdi:eye-outline" className="fs-20" />
            </Button>

            <Button
              variant="outline-primary"
              size="sm"
              className="px-3 py-2"
              onClick={() => onEdit(accessory)}
            >
              <IconifyIcon icon="bx:edit" className="fs-20" />
            </Button>

            <Button
              variant="outline-danger"
              size="sm"
              className="px-3 py-2"
              onClick={() => onDelete(accessory)}
            >
              <IconifyIcon icon="bx:trash" className="fs-20" />
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

// ─── Accessories List Page ───────────────────────────────────────────────────
const AccessoriesPage = () => {
  const [accessoryData, setAccessoryData] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const [deleteModal, setDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedAccessory, setSelectedAccessory] = useState(null);

  const navigate = useNavigate();

  const fetchAccessories = async () => {
    setLoading(true);
    try {
      const query = `?page=${page}&limit=8`;
      const response = await getAccessories(query);

      if (response?.success) {
        const list = response.data || [];
        setAccessoryData(Array.isArray(list) ? list : []);
        setTotalPages(response.totalPages || 1);
        setTotalCount(response.total || list.length);
      } else {
        setAccessoryData([]);
      }
    } catch (err) {
      console.error("Error fetching accessories:", err);
      toast.error("Failed to load accessories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccessories();
  }, [page]);

  const handleDeleteClick = (accessory) => {
    setDeleteModal(true);
    setSelectedAccessory({ ...accessory, title: accessory.name });
  };

  const confirmDelete = async () => {
    try {
      setIsDeleting(true);
      const res = await deleteAccessory(selectedAccessory._id);
      if (res.success) {
        toast.success(res.message || "Accessory deleted successfully");
        setDeleteModal(false);
        fetchAccessories();
      } else {
        toast.error(res.message || "Failed to delete accessory");
      }
    } catch (err) {
      toast.error(err?.message || err?.error || "Failed to delete accessory");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <PageMetaData title="Accessories List" />

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <PageBreadcrumb subName="Ecommerce" title="Accessories" />
          <p className="text-muted mb-0 fw-medium">
            Total Accessories: {totalCount}
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate("/accessories/add")}
        >
          <IconifyIcon icon="bx:plus" className="me-1" />
          Add Accessory
        </Button>
      </div>

      {/* List */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <Row className="row-cols-1 row-cols-md-2 row-cols-xl-4 gx-3">
          {accessoryData.length > 0 ? (
            accessoryData.map((accessory) => (
              <Col key={accessory._id} className="mb-3">
                <AccessoryCard
                  accessory={accessory}
                  onDelete={handleDeleteClick}
                  onEdit={(a) =>
                    navigate("/accessories/add", { state: { product: a } })
                  }
                  onView={(a) => navigate(`/accessories/details/${a._id}`)}
                />
              </Col>
            ))
          ) : (
            <Col xs={12} className="text-center py-5">
              <p className="fs-5 fw-medium text-muted">No Accessories Found</p>
            </Col>
          )}
        </Row>
      )}

      {/* Pagination */}
      {!loading && accessoryData.length > 0 && (
        <div className="d-flex justify-content-center mt-4">
          <ul className="pagination">
            <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage(page - 1)}>
                Previous
              </button>
            </li>

            {Array.from({ length: totalPages }, (_, i) => (
              <li
                className={`page-item ${page === i + 1 ? "active" : ""}`}
                key={i}
              >
                <button
                  className="page-link"
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              </li>
            ))}

            <li
              className={`page-item ${page === totalPages ? "disabled" : ""}`}
            >
              <button className="page-link" onClick={() => setPage(page + 1)}>
                Next
              </button>
            </li>
          </ul>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <DeleteConfrimModal
          confirmDelete={confirmDelete}
          isDeleting={isDeleting}
          handleModal={() => setDeleteModal(false)}
          blogToDelete={selectedAccessory}
        />
      )}
    </>
  );
};

export default AccessoriesPage;
