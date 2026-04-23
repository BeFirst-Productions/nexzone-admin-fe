import PageBreadcrumb from '@/components/layout/PageBreadcrumb';
import PageMetaData from '@/components/PageTitle';
import SellersList from './components/SellersList';
import { useEffect, useState } from 'react';
import { getAllUsers } from '@/api/apis';
const Sellers = () => {
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);

  const fetchData = async (page) => {
    const userData = await getAllUsers(page, 10)
    if (userData?.data?.success) {
      setUsers(userData.data.data)
      setTotalPages(userData.data.totalPages || 1)
      setTotalDocs(userData.data.total || 0)
    }
  };

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return <>
    <PageBreadcrumb subName="Users" title="Users List" />
    <PageMetaData title="User Management" />
    <SellersList
      users={users}
      currentPage={currentPage}
      totalPages={totalPages}
      totalDocs={totalDocs}
      onPageChange={handlePageChange}
      onUserAdded={() => fetchData(currentPage)}
    />
  </>;
};
export default Sellers;