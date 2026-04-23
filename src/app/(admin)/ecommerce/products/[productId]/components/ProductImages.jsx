import clsx from 'clsx';
import { useState, useEffect } from 'react';
import { Card } from 'react-bootstrap';

const ProductImages = ({ product }) => {
  const { images, image: singleImage } = product;

  // Robustly extract image URLs from both formats
  const imageUrls = (images || [])
    .map(img => typeof img === 'string' ? img : img?.url)
    .filter(Boolean);

  // Also include the 'image' field if it's there and not already in the list
  if (singleImage && !imageUrls.includes(singleImage)) {
    imageUrls.unshift(singleImage);
  }

  const [selectedImage, setSelectedImage] = useState('');

  // Update selected image when product data arrives
  useEffect(() => {
    if (imageUrls.length > 0) {
      setSelectedImage(imageUrls[0]);
    }
  }, [product]);

  return (
    <div className="product-images">
      {/* Main Image Display */}
      <Card className="border-0 shadow-sm mb-3">
        <div className="p-3">
          <img
            src={selectedImage || 'https://placehold.co/600x400?text=No+Image'}
            alt={product.name || 'Product'}
            className="img-fluid rounded mx-auto d-block"
            style={{ maxHeight: '450px', objectFit: 'contain', width: '100%' }}
            onError={(e) => { e.target.src = 'https://placehold.co/600x400?text=No+Image'; }}
          />
        </div>
      </Card>

      {/* Thumbnails List (Max 4 as requested) */}
      {imageUrls.length > 1 && (
        <div className="d-flex gap-2 flex-wrap justify-content-center">
          {imageUrls.slice(0, 4).map((url, index) => (
            <div
              key={index}
              className={clsx("cursor-pointer border-2 rounded p-1 transition-all", {
                "border-primary": selectedImage === url,
                "border-light": selectedImage !== url
              })}
              style={{
                width: '85px',
                height: '85px',
                cursor: 'pointer',
                opacity: selectedImage === url ? 1 : 0.7
              }}
              onClick={() => setSelectedImage(url)}
            >
              <img
                src={url}
                alt={`${product.name} thumbnail ${index + 1}`}
                className="w-100 h-100 object-fit-cover rounded"
                onError={(e) => { e.target.src = 'https://placehold.co/100x100?text=Error'; }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductImages;
