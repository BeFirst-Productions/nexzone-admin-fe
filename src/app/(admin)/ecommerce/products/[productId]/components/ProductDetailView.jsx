import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { Button, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const ProductDetailView = ({ product }) => {
  const { name, shortDescription, description, excerpt, category, subCategory, price } = product;
  const navigate = useNavigate();

  return (
    <Card className="shadow-sm border-0 p-4">
      <div className="ps-xl-3 mt-3 mt-xl-0">

        {/* TITLE */}
        <h2 className="fw-bold text-dark mb-2">{name}</h2>

        {/* PRICE */}
        <h3 className="text-primary fw-bold mb-3">
          AED {price || 0}
        </h3>

        {/* CATEGORY BADGES */}
        <div className="d-flex gap-2 mb-3 flex-wrap">
          {category && (
            <span className="badge px-3 py-2 bg-primary text-white">
              <IconifyIcon icon="mdi:folder" className="me-1" />
              {typeof category === 'object' ? category.name : category}
            </span>
          )}

          {subCategory && (
            <span className="badge px-3 py-2 bg-secondary text-white">
              <IconifyIcon icon="mdi:subdirectory-arrow-right" className="me-1" />
              {typeof subCategory === 'object' ? subCategory.name : subCategory}
            </span>
          )}
        </div>

        {/* SUMMARY */}
        {(shortDescription || excerpt) && (
          <div className="mb-4">
            <h5 className="fw-semibold text-dark mb-1">Summary</h5>
            <p className="text-muted fs-5">{shortDescription || excerpt}</p>
          </div>
        )}

        {/* DESCRIPTION */}
        <div className="mb-4">
          <h5 className="fw-semibold text-dark mb-1">Detailed Information</h5>
          <div
            className="text-muted fs-5"
            style={{ lineHeight: "1.7" }}
            dangerouslySetInnerHTML={{ __html: description || '' }}
          />
        </div>

        {/* ACTION BUTTONS */}
        <div className="d-flex justify-content-start gap-2 mt-4">
          <Button
            onClick={() => navigate(`/product/add-product`, { state: { product } })}
            variant="primary"
            className="px-4 py-2 d-flex align-items-center gap-2"
          >
            <IconifyIcon icon="bx:edit" className="fs-18" />
            Edit Product
          </Button>

          <Button
            onClick={() => navigate("/products")}
            variant="outline-secondary"
            className="px-4 py-2 d-flex align-items-center gap-2"
          >
            <IconifyIcon icon="bx:arrow-back" className="fs-18" />
            Back to List
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default ProductDetailView;
