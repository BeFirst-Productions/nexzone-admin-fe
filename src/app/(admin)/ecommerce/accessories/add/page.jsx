import { Card, CardBody, Col, Row } from 'react-bootstrap';
import PageBreadcrumb from '@/components/layout/PageBreadcrumb';
import CreateAccessoryForms from '../components/CreateAccessoryForms';
import PageMetaData from '@/components/PageTitle';

const AddAccessoryPage = () => {
  return (
    <>
      <PageBreadcrumb title="Add Accessory" subName="Accessories" />
      <PageMetaData title="Add Accessory" />

      <Row>
        <Col>
          <Card>
            <CardBody>
              <CreateAccessoryForms />
            </CardBody>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AddAccessoryPage;
