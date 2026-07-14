import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { addressApi } from '../../api/addressApi';
import { AddressForm } from './AddAddress';

const EditAddress = () => {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    addressApi.getAddressById(id)
      .then((res) => { if (res.success) setInitial(res.data); else navigate('/addresses'); })
      .catch(() => navigate('/addresses'))
      .finally(() => setFetching(false));
  }, [id]);

  const handleSubmit = async (form) => {
    setLoading(true);
    try {
      const res = await addressApi.updateAddress(id, form);
      if (res.success) {
        toast.success('Address updated successfully!');
        navigate('/addresses');
      } else {
        throw new Error(res.message || 'Failed');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Update failed');
    } finally { setLoading(false); }
  };

  if (fetching) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" />
    </div>
  );

  if (!initial) return null;

  return (
    <div className="container py-4">
      <div style={{ maxWidth: 700 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h5 className="fw-bold mb-4">Edit Address</h5>
          <AddressForm
            title={<h6 className="fw-bold mb-0">Update Address Details</h6>}
            initial={initial}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/addresses')}
            loading={loading}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default EditAddress;
