import clsx from 'clsx';
import { Link, useNavigate } from 'react-router-dom';
import ReactTable from '@/components/Table';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { currency } from '@/context/constants';
import { deleteProduct } from '@/api/apis';
import { toast } from 'react-toastify';

const ProductsListTable = ({ products, onProductDeleted }) => {
  const navigate = useNavigate();

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        const res = await deleteProduct(id);
        if (res.success) {
          toast.success(res.message || "Product deleted successfully!");
          if (onProductDeleted) onProductDeleted();
        } else {
          toast.error(res.message || "Failed to delete product.");
        }
      } catch (err) {
        console.error("Delete failed:", err);
        const errorMsg = err?.message || err?.error || "Failed to delete product.";
        toast.error(errorMsg);
      }
    }
  };

  const columns = [
    {
      header: 'Product Name',
      cell: ({
        row: {
          original: {
            _id,
            images,
            name,
            description
          }
        }
      }) => (
        <div className="d-flex align-items-center">
          <div className="flex-shrink-0 me-3">
            <Link to={`/products/view/${_id}`}>
              <img src={images && images.length > 0 ? images[0] : ''} alt={name} className="img-fluid avatar-sm border rounded" />
            </Link>
          </div>
          <div className="flex-grow-1">
            <h5 className="mt-0 mb-1">
              <Link to={`/products/view/${_id}`} className="text-reset">
                {name}
              </Link>
            </h5>
            <span className="fs-13 text-muted text-truncate d-inline-block" style={{ maxWidth: '200px' }}>
              {description ? description.replace(/<[^>]*>?/gm, '') : '—'}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Category',
      cell: ({ row: { original } }) => original.category || '—'
    },
    {
      header: 'Sub Category',
      cell: ({ row: { original } }) => original.subCategory || '—'
    },
    {
      header: 'Price',
      cell: ({ row: { original } }) => currency + (original.price || 0)
    },
    {
      header: 'Action',
      cell: ({ row: { original: { _id, ...rest } } }) => (
        <>
          <button
            type="button"
            className="btn btn-sm btn-soft-secondary me-1"
            onClick={() => navigate(`/products/create`, { state: { product: { _id, ...rest } } })}
          >
            <IconifyIcon icon="bx:edit" className="fs-18" />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-soft-danger"
            onClick={() => handleDeleteProduct(_id)}
          >
            <IconifyIcon icon="bx:trash" className="fs-18" />
          </button>
        </>
      )
    }
  ];

  const pageSizeList = [5, 10, 20, 50];
  return (
    <ReactTable
      columns={columns}
      data={products}
      rowsPerPageList={pageSizeList}
      pageSize={10}
      tableClass="text-nowrap mb-0"
      theadClass="bg-light bg-opacity-50"
      showPagination
    />
  );
};

export default ProductsListTable;