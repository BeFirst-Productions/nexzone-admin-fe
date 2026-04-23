import clsx from 'clsx';
import React, { useEffect, useState, useRef } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import GeneralDetailsForm from './GeneralDetailsForm';
import MetaDataForm from './MetaDataForm';
import ProductGalleryForm from './ProductGalleryForm';
import ProductSubmittedForm from './ProductSubmittedForm';
import { useLocation, useNavigate } from 'react-router-dom';
import { addProduct, updateProduct } from '@/api/apis';
import { toast } from 'react-toastify';

const formSteps = [
  { index: 1, name: 'Product Detail', icon: 'bxs:contact', component: GeneralDetailsForm },
  { index: 2, name: 'Product Images', icon: 'bx:images', component: ProductGalleryForm },
  // { index: 3, name: 'Meta Data', icon: 'bxs:book', component: MetaDataForm },
  { index: 3, name: 'Finish', icon: 'bxs:check-circle', component: ProductSubmittedForm }
];

const CreateProductForms = () => {

  const [activeStep, setActiveStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const location = useLocation();
  const navigate = useNavigate();

  const generalRef = useRef();  // Step 1 validation
  const metaRef = useRef();     // Step 3 validation

  const editingProduct = location?.state?.product || null;
  const isEditMode = Boolean(editingProduct);

  const [productData, setProductData] = useState({
    name: '',
    shortDescription: '',
    description: '',
    price: '',
    images: [null, null, null, null],
    existingImages: [],
    metaTitle: '',
    metaKeywords: '',
    metaDescription: '',
    canonical: '',
    subCategory: '',
    category: ''
  });

  useEffect(() => {
    if (isEditMode && editingProduct) {
      setProductData({
        name: editingProduct.name,
        shortDescription: editingProduct.shortDescription || editingProduct.excerpt,
        description: editingProduct.description,
        price: editingProduct.price,
        images: [null, null, null, null],
        existingImages: (editingProduct.images || (editingProduct.image ? [editingProduct.image] : [])).map(img => typeof img === 'string' ? img : img.url),
        metaTitle: editingProduct.metaTitle,
        metaKeywords: editingProduct.metaKeywords,
        metaDescription: editingProduct.metaDescription,
        canonical: editingProduct.canonical,
        subCategory: editingProduct.category?.parent ? (editingProduct.category._id || editingProduct.category) : '',
        category: editingProduct.category?.parent ? (editingProduct.category.parent._id || editingProduct.category.parent) : (editingProduct.category?._id || editingProduct.category)
      });
    } else {
      // RESET STATE when moving to Create mode (fixes stale state between navigations)
      setProductData({
        name: '',
        shortDescription: '',
        description: '',
        price: '',
        images: [null, null, null, null],
        existingImages: [],
        metaTitle: '',
        metaKeywords: '',
        metaDescription: '',
        canonical: '',
        subCategory: '',
        category: ''
      });
      setFormErrors({});
      setActiveStep(1);
    }
  }, [isEditMode, editingProduct]);

  const updateProductData = (patch) => {
    setProductData(prev => ({ ...prev, ...patch }));
  };

  // VALIDATION PER STEP
  const validateStep = async () => {
    if (activeStep === 1) {
      return await generalRef.current.validateStep();
    }

    if (activeStep === 2) {
      const hasImages = productData.images.some(img => img !== null) || productData.existingImages.length > 0;
      return hasImages;
    }

    return true;
  };

  const handleNext = async () => {
    const ok = await validateStep();
    if (!ok) {
      if (activeStep === 2) toast.error("Please upload at least one image.");
      return;
    }

    setActiveStep(prev => prev + 1);
  };

  const isFormValid = () => {
    return (
      productData.name.trim() &&
      productData.description.trim() &&
      (productData.images.some(img => img !== null) || productData.existingImages.length > 0) &&
      productData.category
    );
  };

  const handleSubmitProduct = async () => {
    if (!isFormValid()) {
      toast.error("Please fill all required fields before submitting.");
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const formData = new FormData();

      // Ensure we only send valid data strings/files
      Object.entries(productData).forEach(([key, value]) => {
        if (key === "images" || key === "existingImages") return;
        if (key === "category" || key === "subCategory") return; // Handled separately

        // Skip null/undefined to prevent sending "null" or "undefined" as strings
        if (value !== null && value !== undefined && value !== "") {
          if (typeof value === "object" && !(value instanceof File)) {
            // CRITICAL: If a field is accidentally an object, stringify it
            console.warn(`Field "${key}" is an object, stringifying to avoid [object Object]:`, value);
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, value);
          }
        }
      });
      
      // Determine what to send for category
      if (productData.subCategory) {
        formData.append("category", productData.subCategory);
      } else if (productData.category) {
        formData.append("category", productData.category);
      }

      // Handle new images
      productData.images.forEach((img) => {
        if (img instanceof File) {
          formData.append("images", img);
        }
      });

      // Handle existing images
      if (isEditMode) {
        formData.append("existingImages", JSON.stringify(productData.existingImages));
      }

      const res = isEditMode
        ? await updateProduct(editingProduct._id, formData)
        : await addProduct(formData);

      if (res.success) {
        toast.success(isEditMode ? "Product updated successfully!" : "Product added successfully!");
        navigate("/products");
      } else {
        throw new Error(res.message || "Failed to save product");
      }
    } catch (err) {
      console.error("Submission error:", err);
      // Backend error response usually contains 'error' or 'message'
      const errorMsg = err?.error || err?.message || "Error saving product. Try again!";

      toast.error(errorMsg);

      let newErrors = {};
      if (errorMsg.toLowerCase().includes("category")) {
        newErrors.category = "Please select a valid category.";
      }

      setFormErrors(newErrors);
      setActiveStep(1);
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="m-0">{isEditMode ? "Edit Product" : "Create Product"}</h4>

        <button
          className="btn btn-outline-danger"
          onClick={() => navigate("/products")}
        >
          Cancel
        </button>
      </div>

      <Tabs
        activeKey={activeStep}
        className="nav nav-tabs card-tabs"
        onSelect={() => { }}
        style={{ pointerEvents: "none" }}
      >
        {formSteps.map(step => {
          const Component = step.component;

          return (
            <Tab
              key={step.index}
              eventKey={step.index}
              tabClassName="pb-3"
              title={
                <span className="fw-semibold">
                  <IconifyIcon icon={step.icon} className="me-1" />
                  <span>{step.name}</span>
                </span>
              }
            >
              <Component
                ref={step.index === 1 ? generalRef : step.index === 3 ? metaRef : null}
                updateProductData={updateProductData}
                productData={productData}
                formErrors={formErrors}
                error={activeStep === 2 && !productData.images.some(img => img !== null) && productData.existingImages.length === 0
                  ? "At least one image is required"
                  : null}
              />

            </Tab>
          );
        })}
      </Tabs>

      <div className="d-flex justify-content-between mt-3">
        <button
          onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
          className="btn btn-primary"
          disabled={activeStep === 1}
        >
          <IconifyIcon icon="bx:left-arrow-alt" className="me-2" />
          Back
        </button>

        {activeStep < formSteps.length ? (
          <button onClick={handleNext} className="btn btn-primary">
            Next <IconifyIcon icon="bx:right-arrow-alt" className="ms-2" />
          </button>
        ) : (
          <button
            onClick={handleSubmitProduct}
            className="btn btn-success"
            disabled={isSubmitting || !isFormValid()}
          >
            {isSubmitting ? "Saving..." : "Submit Product"}
          </button>
        )}
      </div>
    </>
  );
};

export default CreateProductForms;
