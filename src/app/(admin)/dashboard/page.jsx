import PageBreadcrumb from '@/components/layout/PageBreadcrumb';
import PageMetaData from '@/components/PageTitle';
import { Col, Row } from 'react-bootstrap';
import Stats from './analytics/components/Stats';
import Conversions from './analytics/components/Conversions';


export default function Home() {
  return <>
    <PageBreadcrumb title="Dashboard" />
    <PageMetaData title="Dashboard" />

    <Row className="mt-4 align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
      <Col>
        <div className="text-center p-4">
          <h1 className="fw-bold text-primary mb-3">Welcome to Nexzone</h1>
          <h4 className="text-muted">Manage your business seamlessly with the Nexzone Admin Dashboard.</h4>
        </div>
      </Col>
    </Row>

    {/* 
      <Row>
        <Col xxl={3}>
          <Stats />
        </Col>
        <Col xxl={9}>
          <Conversions />
        </Col>
      </Row> 
      */}

  </>;
}