import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useState, useRef, forwardRef, useImperativeHandle, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { Col, Row } from 'react-bootstrap';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import SelectFormInput from '@/components/form/SelectFormInput';
import { getAllCategoriesForDropdown } from '@/api/apis';
import TextFormInput from '@/components/form/TextFormInput';

const generalFormSchema = yup.object({
  name: yup.string().required('Product name is required'),
  shortDescription: yup.string().required('Short description is required'),
  description: yup.string().required('Product overview is required').test('is-empty', 'Product overview is required', (value) => value !== '<p><br></p>' && value !== ''),
  price: yup.number().transform((value, originalValue) => originalValue === "" ? undefined : value).typeError('Price must be a number').optional(),
  category: yup.string().required("Category is required"),
  subCategory: yup.string().test('is-subcategory-required', 'Sub category is required', function (value) {
    const { categories } = this.options.context || {};
    const { category } = this.parent;
    if (!categories || !category) return true;

    const selectedCat = categories.find(c => (c._id || c.id) === category);
    if (selectedCat && selectedCat.subcategories?.length > 0) {
      return !!value;
    }
    return true;
  }),
});

const GeneralDetailsForm = forwardRef(({ updateProductData, productData, formErrors }, ref) => {
  const initialLoad = useRef(false);
  const [categories, setCategories] = useState([]);
  const [productDescriptionContent, setProductDescriptionContent] = useState("");

  const {
    control,
    reset,
    watch,
    setValue,
    register,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(generalFormSchema),
    context: { categories },
    defaultValues: {
      name: "",
      shortDescription: "",
      description: "",
      category: "",
      subCategory: "",
      price: ""
    },
  });

  // 1. Watch the category field to determine which subcategories to show
  const selectedCategoryId = watch("category");

  // 2. Derive the subcategories list based on selected parent category
  const subCategoryOptions = useMemo(() => {
    const selectedCat = categories.find((cat) => (cat._id || cat.id) === selectedCategoryId);
    if (selectedCat && Array.isArray(selectedCat.subcategories)) {
      return selectedCat.subcategories.map((sub) => ({
        value: sub._id || sub.id,
        label: sub.name,
      }));
    }
    return [];
  }, [selectedCategoryId, categories]);

  // Fetch Categories
  useEffect(() => {
    const fetchCats = async () => {
      const res = await getAllCategoriesForDropdown();
      const data = res?.data || res?.categories || res || [];
      setCategories(Array.isArray(data) ? data : []);
    };
    fetchCats();
  }, []);

  // Expose validation to parent
  useImperativeHandle(ref, () => ({
    validateStep: async () => {
      return await trigger();
    },
  }));

  // Load initial data (Edit Mode)
  useEffect(() => {
    reset({
      name: productData.name ?? "",
      shortDescription: productData.shortDescription ?? "",
      description: productData.description ?? "",
      price: productData.price ?? "",
      category: productData.category ?? "",
      subCategory: productData.subCategory ?? ""
    });
    setProductDescriptionContent(productData.description ?? "");
  }, [productData, reset]);

  // Sync with parent state
  useEffect(() => {
    const sub = watch((values) => {
      updateProductData({
        ...values,
        price: values.price === "" ? "" : values.price
      });
    });
    return () => sub.unsubscribe();
  }, [watch, updateProductData]);

  // Reset subcategory if parent category changes
  const handleCategoryChange = (val) => {
    setValue("category", val);
    setValue("subCategory", ""); // Clear subcategory when parent changes
  };

  return (
    <form noValidate>
      <input type="hidden" {...register("description")} />

      <Row>
        <Col lg={6}>
          <TextFormInput control={control} label="Product Name" name="name" containerClassName="mb-3" />
        </Col>
        <Col lg={6}>
          <TextFormInput control={control} name="shortDescription" label="Short Description" containerClassName="mb-3" />
        </Col>
      </Row>

      <Row>
        <Col lg={4}>
          <TextFormInput control={control} name="price" label="Price" containerClassName="mb-3" />
        </Col>

        {/* MAIN CATEGORY */}
        <Col lg={4}>
          <SelectFormInput
            control={control}
            name="category"
            label="Category"
            containerClassName="mb-3"
            options={categories.map(cat => ({ value: cat._id || cat.id, label: cat.name }))}
            onChange={(val) => handleCategoryChange(val)}
          />
          {errors.category && <p className="text-danger small mt-1">{errors.category.message}</p>}
        </Col>

        {/* SUB CATEGORY (Conditionally shown) */}
        {subCategoryOptions.length > 0 && (
          <Col lg={4}>
            <SelectFormInput
              control={control}
              name="subCategory"
              label="Sub Category"
              containerClassName="mb-3"
              placeholder="Select sub category"
              options={subCategoryOptions}
            />
            {errors.subCategory && <p className="text-danger small mt-1">{errors.subCategory.message}</p>}
          </Col>
        )}
      </Row>

      <Row>
        <Col lg={12}>
          <div className="mb-5 mt-3" style={{ minHeight: '250px' }}>
            <label className="form-label">Product Overview</label>
            <ReactQuill
              theme="snow"
              style={{ height: 195 }}
              value={productDescriptionContent}
              onChange={(val) => {
                setProductDescriptionContent(val);
                setValue("description", val, { shouldValidate: true });
              }}
            />
          </div>
          {errors.description && <p className="text-danger small mt-1">{errors.description.message}</p>}
        </Col>
      </Row>
    </form>
  );
});

export default GeneralDetailsForm;