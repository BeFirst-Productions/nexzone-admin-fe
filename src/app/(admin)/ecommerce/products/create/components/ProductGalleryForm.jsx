import { useRef } from "react";
import { Icon } from "@iconify/react";

const ProductGalleryForm = ({ productData, updateProductData, error }) => {
  const fileInputRef = useRef();

  // productData.images should be an array [null, null, null, null]
  // productData.existingImages should be an array of strings

  const images = productData.images || [null, null, null, null];
  const existingImages = productData.existingImages || [];

  const handleFileChange = (index, e) => {
    const file = e.target.files[0] || null;
    if (file) {
      const newImages = [...images];
      newImages[index] = file;
      updateProductData({ images: newImages });
    }
  };

  const removeImage = (index, isExisting = false) => {
    if (isExisting) {
      const newExisting = [...existingImages];
      newExisting.splice(index, 1);
      updateProductData({ existingImages: newExisting });
    } else {
      const newImages = [...images];
      newImages[index] = null;
      updateProductData({ images: newImages });
    }
  };

  return (
    <div className="p-3 gallery-container">
      <label className="fs-18 fw-bold mb-4 d-block">Product Gallery</label>

      <div className="product-image-grid-equal">
        {[0, 1, 2, 3].map((index) => {
          const file = images[index];
          const existing = existingImages[index];
          const preview = file ? URL.createObjectURL(file) : existing || null;

          return (
            <div key={index} className={`image-slot ${!preview ? 'empty' : ''}`}>
              {!preview ? (
                <div
                  onClick={() => document.getElementById(`image-input-${index}`).click()}
                  className="upload-placeholder"
                >
                  <Icon icon={index === 0 ? "solar:camera-add-bold-duotone" : "bx:plus"} width={index === 0 ? "32" : "24"} height={index === 0 ? "32" : "24"} />
                  {index === 0 && <span className="mt-1 fw-semibold fs-12">Add Main</span>}
                </div>
              ) : (
                <div className="preview-container">
                  <button
                    type="button"
                    className="remove-image-btn small"
                    onClick={() => removeImage(index, !!existing)}
                  >
                    <Icon icon="mdi:close" width="14" height="14" />
                  </button>
                  <img src={preview} alt={`Product ${index + 1}`} className="img-preview" />
                  {index === 0 && <div className="image-badge-small">Main</div>}
                </div>
              )}
              <input
                id={`image-input-${index}`}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => handleFileChange(index, e)}
              />
            </div>
          );
        })}
      </div>

      {error && <p className="text-danger small mt-4 fw-medium"><Icon icon="bx:error-circle" className="me-1" />{error}</p>}

      <style jsx>{`
        .product-image-grid-equal {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          max-width: 100%;
          margin: 0 auto;
        }
        .image-slot {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          border: 1px solid #e1e4e8;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: #ffffff;
          transition: all 0.2s ease;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }
        .image-slot.empty {
          background: #fdfdfd;
          border: 2px dashed #d1d5db;
        }
        .image-slot:hover {
          border-color: #5a5ad1;
          box-shadow: 0 4px 12px rgba(90, 90, 209, 0.1);
        }
        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          color: #6c757d;
          cursor: pointer;
          width: 100%;
          height: 100%;
          justify-content: center;
          text-align: center;
          padding: 5px;
        }
        .preview-container {
          position: relative;
          width: 100%;
          height: 100%;
        }
        .img-preview {
          width: 100%;
          height: 100%;
          object-fit: cover;
          background: #f9fafb;
        }
        .remove-image-btn.small {
           position: absolute;
           top: 5px;
           right: 5px;
           background: #ff4d4f;
           border: none;
           width: 24px;
           height: 24px;
           border-radius: 6px;
           color: white;
           display: flex;
           align-items: center;
           justify-content: center;
           cursor: pointer;
           z-index: 10;
           box-shadow: 0 2px 5px rgba(0,0,0,0.1);
           transition: transform 0.2s;
        }
        .remove-image-btn:hover {
          transform: scale(1.1);
          background: #ff7875;
        }
        .image-badge-small {
          position: absolute;
          bottom: 8px;
          left: 8px;
          background: rgba(90, 90, 209, 0.9);
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 600;
          pointer-events: none;
        }
        @media (max-width: 992px) {
           .product-image-grid-equal {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 576px) {
          .product-image-grid-equal {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default ProductGalleryForm;
