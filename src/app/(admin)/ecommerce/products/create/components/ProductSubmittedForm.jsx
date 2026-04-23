import IconifyIcon from "@/components/wrappers/IconifyIcon";
import { Col, Row } from "react-bootstrap";

const ProductSubmittedForm = ({ productData }) => {
  const newImagesCount = productData.images.filter(img => img !== null).length;
  const existingImagesCount = productData.existingImages.length;
  const totalImages = newImagesCount + existingImagesCount;

  return (
    <Row className="d-flex justify-content-center">
      <Col lg={8}>
        <div className="text-center">
          <IconifyIcon icon="bx:check-double" className="text-success h2" />
          <h3 className="mt-0">You're almost done!</h3>
          <h5 className="w-75 mb-2 mt-3 mx-auto text-muted">
            Review your product details and press "Submit Product" to publish.
          </h5>

          <div className="text-start mb-3 mt-4">
            <strong>Name:</strong> {productData.name || "—"} <br />
            <strong>Category Default ID:</strong> {productData.category || "—"} <br />
            <strong>Price:</strong> {productData.price || "—"} <br />

            <div className="mt-3">
              <strong>Images ({totalImages}):</strong>
              <div className="d-flex gap-2 flex-wrap mt-2 justify-content-center">
                {productData.existingImages.map((img, idx) => (
                  <div key={`existing-${idx}`} className="preview-thumb">
                    <img src={img} alt="Preview" />
                  </div>
                ))}
                {productData.images.map((img, idx) => {
                  if (!img) return null;
                  return (
                    <div key={`new-${idx}`} className="preview-thumb">
                      <img src={URL.createObjectURL(img)} alt="Preview" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
          .preview-thumb {
            width: 80px;
            height: 80px;
            border-radius: 8px;
            overflow: hidden;
            border: 1px solid #eee;
            background: #f9f9f9;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
          }
          .preview-thumb img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        `}</style>
      </Col>
    </Row>
  );
};

export default ProductSubmittedForm;
