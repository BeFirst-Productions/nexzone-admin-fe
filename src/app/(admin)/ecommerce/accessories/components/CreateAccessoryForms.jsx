import clsx from 'clsx';
import React, { useEffect, useState, useRef } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import AccessoryDetailsForm from './AccessoryDetailsForm';
import ProductGalleryForm from '../../products/create/components/ProductGalleryForm';
import ProductSubmittedForm from '../../products/create/components/ProductSubmittedForm';
import { useLocation, useNavigate } from 'react-router-dom';
import { addAccessory, updateAccessory } from '@/api/apis';
import { toast } from 'react-toastify';

const formSteps = [
  { index: 1, name: 'Accessory Detail', icon: 'bxs:contact', component: AccessoryDetailsForm },
  { index: 2, name: 'Images', icon: 'bx:images', component: ProductGalleryForm },
  { index: 3, name: 'Finish', icon: 'bxs:check-circle', component: ProductSubmittedForm },
];

const CreateAccessoryForms = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const location = useLocation();
  const navigate = useNavigate();

  const detailsRef = useRef();

  const editingProduct = location?.state?.product || null;
  const isEditMode = Boolean(editingProduct);

  const [formData, setFormData] = useState({
    name: '',
    shortDescription: '',
    description: '',
    price: '',
    images: [null, null, null, null],
    existingImages: [],
  });

  useEffect(() => {
    if (isEditMode && editingProduct) {
      setFormData({
        name: editingProduct.name || '',
        shortDescription: editingProduct.shortDescription || '',
        description: editingProduct.description || '',
        price: editingProduct.price || '',
        images: [null, null, null, null],
        existingImages: (
          editingProduct.images || (editingProduct.image ? [editingProduct.image] : [])
        ).map((img) => (typeof img === 'string' ? img : img.url)),
      });
    } else {
      setFormData({
        name: '',
        shortDescription: '',
        description: '',
        price: '',
        images: [null, null, null, null],
        existingImages: [],
      });
      setFormErrors({});
      setActiveStep(1);
    }
  }, [isEditMode, editingProduct]);

  const updateFormData = (patch) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const validateStep = async () => {
    if (activeStep === 1) return await detailsRef.current.validateStep();
    if (activeStep === 2) {
      return formData.images.some((img) => img !== null) || formData.existingImages.length > 0;
    }
    return true;
  };

  const handleNext = async () => {
    const ok = await validateStep();
    if (!ok) {
      if (activeStep === 2) toast.error('Please upload at least one image.');
      return;
    }
    setActiveStep((prev) => prev + 1);
  };

  const isFormValid = () =>
    formData.name.trim() &&
    formData.description.trim() &&
    (formData.images.some((img) => img !== null) || formData.existingImages.length > 0);

  const handleSubmit = async () => {
    if (!isFormValid()) {
      toast.error('Please fill all required fields before submitting.');
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const fd = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'images' || key === 'existingImages') return;
        if (value !== null && value !== undefined && value !== '') {
          fd.append(key, value);
        }
      });

      formData.images.forEach((img) => {
        if (img instanceof File) fd.append('images', img);
      });

      if (isEditMode) {
        fd.append('existingImages', JSON.stringify(formData.existingImages));
      }

      const res = isEditMode
        ? await updateAccessory(editingProduct._id, fd)
        : await addAccessory(fd);

      if (res.success) {
        toast.success(isEditMode ? 'Accessory updated!' : 'Accessory added!');
        navigate('/accessories');
      } else {
        throw new Error(res.message || 'Failed to save accessory');
      }
    } catch (err) {
      toast.error(err?.error || err?.message || 'Error saving accessory. Try again!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="m-0">{isEditMode ? 'Edit Accessory' : 'Add Accessory'}</h4>
        <button className="btn btn-outline-danger" onClick={() => navigate('/accessories')}>
          Cancel
        </button>
      </div>

      <Tabs
        activeKey={activeStep}
        className="nav nav-tabs card-tabs"
        onSelect={() => {}}
        style={{ pointerEvents: 'none' }}
      >
        {formSteps.map((step) => {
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
                ref={step.index === 1 ? detailsRef : null}
                updateProductData={updateFormData}
                productData={formData}
                formErrors={formErrors}
                error={
                  activeStep === 2 &&
                  !formData.images.some((img) => img !== null) &&
                  formData.existingImages.length === 0
                    ? 'At least one image is required'
                    : null
                }
              />
            </Tab>
          );
        })}
      </Tabs>

      <div className="d-flex justify-content-between mt-3">
        <button
          onClick={() => setActiveStep((prev) => Math.max(1, prev - 1))}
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
            onClick={handleSubmit}
            className="btn btn-success"
            disabled={isSubmitting || !isFormValid()}
          >
            {isSubmitting ? 'Saving...' : 'Submit Accessory'}
          </button>
        )}
      </div>
    </>
  );
};

export default CreateAccessoryForms;
