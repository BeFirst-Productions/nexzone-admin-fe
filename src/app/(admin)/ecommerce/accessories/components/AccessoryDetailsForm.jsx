import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { Col, Row } from 'react-bootstrap';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import TextFormInput from '@/components/form/TextFormInput';

const schema = yup.object({
  name: yup.string().required('Accessory name is required'),
  shortDescription: yup.string().required('Short description is required'),
  description: yup
    .string()
    .required('Description is required')
    .test('is-empty', 'Description is required', (v) => v !== '<p><br></p>' && v !== ''),
  price: yup
    .number()
    .transform((v, o) => (o === '' ? undefined : v))
    .typeError('Price must be a number')
    .optional(),
});

const AccessoryDetailsForm = forwardRef(({ updateProductData, productData }, ref) => {
  const [descContent, setDescContent] = useState('');

  const {
    control,
    reset,
    watch,
    setValue,
    register,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      shortDescription: '',
      description: '',
      price: '',
    },
  });

  // Expose validation to parent
  useImperativeHandle(ref, () => ({
    validateStep: async () => await trigger(),
  }));

  // On edit mode, load existing data
  useEffect(() => {
    reset({
      name: productData.name ?? '',
      shortDescription: productData.shortDescription ?? '',
      description: productData.description ?? '',
      price: productData.price ?? '',
    });
    setDescContent(productData.description ?? '');
  }, [productData, reset]);

  // Sync all field changes up to parent
  useEffect(() => {
    const sub = watch((values) => {
      updateProductData(values);
    });
    return () => sub.unsubscribe();
  }, [watch, updateProductData]);

  return (
    <form noValidate>
      <input type="hidden" {...register('description')} />

      {/* Row 1: Name + Short Description */}
      <Row>
        <Col lg={6}>
          <TextFormInput control={control} label="Accessory Name" name="name" containerClassName="mb-3" />
        </Col>
        <Col lg={6}>
          <TextFormInput control={control} name="shortDescription" label="Short Description" containerClassName="mb-3" />
        </Col>
      </Row>

      {/* Row 2: Price */}
      <Row>
        <Col lg={4}>
          <TextFormInput control={control} name="price" label="Price (AED)" containerClassName="mb-3" />
        </Col>
      </Row>

      {/* Description */}
      <Row>
        <Col lg={12}>
          <div className="mb-5 mt-3" style={{ minHeight: '250px' }}>
            <label className="form-label">Description</label>
            <ReactQuill
              theme="snow"
              style={{ height: 195 }}
              value={descContent}
              onChange={(val) => {
                setDescContent(val);
                setValue('description', val, { shouldValidate: true });
              }}
            />
          </div>
          {errors.description && (
            <p className="text-danger small mt-1">{errors.description.message}</p>
          )}
        </Col>
      </Row>
    </form>
  );
});

export default AccessoryDetailsForm;
