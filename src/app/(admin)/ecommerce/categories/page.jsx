import PageBreadcrumb from '@/components/layout/PageBreadcrumb';
import PageMetaData from '@/components/PageTitle';
import CategoriesList from './components/CategoriesList';
import { useEffect, useState } from 'react';
import { getCategories } from '@/api/apis';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch with a large limit to show all categories in the scrollable list
            const response = await getCategories(1, 1000);
            let items = [];

            if (response?.data && Array.isArray(response.data)) {
                items = response.data;
            } else if (Array.isArray(response)) {
                items = response;
            } else if (response?.categories && Array.isArray(response.categories)) {
                items = response.categories;
            } else if (response?.success && Array.isArray(response.data)) {
                items = response.data;
            } else if (response?.data?.data && Array.isArray(response.data.data)) {
                items = response.data.data;
            } else {
                items = response || [];
            }

            setCategories(items);
        } catch (error) {
            console.error("Error fetching categories:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return <>
        <PageBreadcrumb subName="Ecommerce" title="Categories List" />
        <PageMetaData title="Category Management" />
        {loading ? (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        ) : (
            <CategoriesList
                categories={categories}
                onCategoryAdded={fetchData}
            />
        )}
    </>;
};
export default Categories;
