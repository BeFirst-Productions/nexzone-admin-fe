import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardBody, Col, Row, Button } from 'react-bootstrap';
import PageBreadcrumb from '@/components/layout/PageBreadcrumb';
import PageMetaData from '@/components/PageTitle';
import IconifyIcon from '@/components/wrappers/IconifyIcon';
import { getAccessory } from '@/api/apis';

// ─── Image Gallery ────────────────────────────────────────────────────────────
const AccessoryImages = ({ accessory }) => {
  const imageUrls = (accessory.images || [])
    .map((img) => (typeof img === 'string' ? img : img?.url))
    .filter(Boolean);

  const [selected, setSelected] = useState(imageUrls[0] || '');

  useEffect(() => {
    if (imageUrls.length > 0) setSelected(imageUrls[0]);
  }, [accessory]);

  return (
    <div>
      {/* Main Image */}
      <Card className="border-0 shadow-sm mb-3">
        <div className="p-3">
          <img
            src={selected || 'https://placehold.co/600x400?text=No+Image'}
            alt={accessory.name}
            className="img-fluid rounded mx-auto d-block"
            style={{ maxHeight: 420, objectFit: 'contain', width: '100%' }}
            onError={(e) => { e.target.src = 'https://placehold.co/600x400?text=No+Image'; }}
          />
        </div>
      </Card>

      {/* Thumbnails */}
      {imageUrls.length > 1 && (
        <div className="d-flex gap-2 flex-wrap justify-content-center">
          {imageUrls.slice(0, 4).map((url, i) => (
            <div
              key={i}
              onClick={() => setSelected(url)}
              style={{
                width: 80,
                height: 80,
                cursor: 'pointer',
                border: selected === url ? '2px solid #5a5ad1' : '2px solid #e1e4e8',
                borderRadius: 10,
                overflow: 'hidden',
                opacity: selected === url ? 1 : 0.65,
                transition: 'all 0.2s',
              }}
            >
              <img
                src={url}
                alt={`thumb-${i}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.src = 'https://placehold.co/100x100?text=Err'; }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Detail Info ──────────────────────────────────────────────────────────────
const AccessoryInfo = ({ accessory }) => {
  const navigate = useNavigate();
  const { name, shortDescription, description, price } = accessory;

  return (
    <Card className="shadow-sm border-0 p-4 h-100">
      <div>
        {/* Name */}
        <h2 className="fw-bold text-dark mb-2">{name}</h2>

        {/* Price */}
        <h3 className="text-primary fw-bold mb-3">AED {price || 0}</h3>

        {/* Short Description */}
        {shortDescription && (
          <div className="mb-4">
            <h5 className="fw-semibold text-dark mb-1">Summary</h5>
            <p className="text-muted fs-5">{shortDescription}</p>
          </div>
        )}

        {/* Description */}
        {description && (
          <div className="mb-4">
            <h5 className="fw-semibold text-dark mb-1">Description</h5>
            <div
              className="text-muted fs-5"
              style={{ lineHeight: '1.7' }}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          </div>
        )}

        {/* Actions */}
        <div className="d-flex gap-2 mt-4">
          <Button
            variant="primary"
            className="px-4 py-2 d-flex align-items-center gap-2"
            onClick={() => navigate('/accessories/add', { state: { product: accessory } })}
          >
            <IconifyIcon icon="bx:edit" className="fs-18" />
            Edit Accessory
          </Button>

          <Button
            variant="outline-secondary"
            className="px-4 py-2 d-flex align-items-center gap-2"
            onClick={() => navigate('/accessories')}
          >
            <IconifyIcon icon="bx:arrow-back" className="fs-18" />
            Back to List
          </Button>
        </div>
      </div>
    </Card>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const AccessoryDetailPage = () => {
  const { id } = useParams();
  const [accessory, setAccessory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getAccessory(id);
        if (res?.success) setAccessory(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetch();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  if (!accessory) {
    return (
      <div className="text-center py-5">
        <p className="text-muted fs-5">Accessory not found.</p>
      </div>
    );
  }

  return (
    <>
      <PageBreadcrumb title="Accessory Details" subName="Accessories" />
      <PageMetaData title={accessory.name ?? 'Accessory Details'} />

      <Row>
        <Col>
          <Card>
            <CardBody>
              <Row>
                <Col lg={4}>
                  <AccessoryImages accessory={accessory} />
                </Col>
                <Col lg={8}>
                  <AccessoryInfo accessory={accessory} />
                </Col>
              </Row>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AccessoryDetailPage;
