import React, { useState, useEffect, useRef } from 'react';
import { MainLayout } from '../../layouts/MainLayout';
import { ServiceCard } from '../../components/cards/ServiceCard';
import { Loader } from '../../components/loaders/Loader';
import { serviceService } from '../../services/service.service';
import { SERVICE_CATEGORIES } from '../../utils/constants';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const DUMMY_SERVICES = [
  {
    _id: '6674a0b1c9d7e2f5a3b4c5a1',
    title: 'Home Cleaning Service',
    category: 'Cleaning',
    description: 'Professional home cleaning with eco-friendly products',
    price: 499,
    rating: 4.8,
    reviews: 45,
    provider: { name: 'John Services', _id: '6674a0b1c9d7e2f5a3b4c5a2' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5a3',
    title: 'Plumbing Repair',
    category: 'Plumbing',
    description: 'Expert plumbing services for all kinds of issues',
    price: 799,
    rating: 4.6,
    reviews: 38,
    provider: { name: 'Mike Plumbing', _id: '6674a0b1c9d7e2f5a3b4c5a4' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5a5',
    title: 'Electrical Installation',
    category: 'Electrical',
    description: 'Professional electrical services and installations',
    price: 1299,
    rating: 4.9,
    reviews: 52,
    provider: { name: 'Alex Electrical', _id: '6674a0b1c9d7e2f5a3b4c5a6' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5a7',
    title: 'Carpentry Work',
    category: 'Carpentry',
    description: 'Custom carpentry and furniture repair services',
    price: 1599,
    rating: 4.7,
    reviews: 31,
    provider: { name: 'David Carpentry', _id: '6674a0b1c9d7e2f5a3b4c5a8' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5a9',
    title: 'Painting Service',
    category: 'Painting',
    description: 'Interior and exterior painting with premium paints',
    price: 899,
    rating: 4.5,
    reviews: 28,
    provider: { name: 'Sarah Painting', _id: '6674a0b1c9d7e2f5a3b4c5ab' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5ac',
    title: 'AC Repair & Maintenance',
    category: 'AC Repair',
    description: 'Fast and reliable AC repair and maintenance',
    price: 599,
    rating: 4.8,
    reviews: 42,
    provider: { name: 'Cool Air Services', _id: '6674a0b1c9d7e2f5a3b4c5ad' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5ae',
    title: 'Appliance Repair',
    category: 'Appliance Repair',
    description: 'Expert repair for all household appliances',
    price: 699,
    rating: 4.4,
    reviews: 35,
    provider: { name: 'Tech Repair Hub', _id: '6674a0b1c9d7e2f5a3b4c5af' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5b0',
    title: 'Home Maintenance Package',
    category: 'Home Maintenance',
    description: 'Complete home maintenance and inspection service',
    price: 1199,
    rating: 4.6,
    reviews: 40,
    provider: { name: 'Home Care Pro', _id: '6674a0b1c9d7e2f5a3b4c5b1' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5b2',
    title: 'Beauty & Massage',
    category: 'Beauty & Wellness',
    description: 'Professional beauty and relaxation services',
    price: 799,
    rating: 4.9,
    reviews: 68,
    provider: { name: 'Wellness Spa', _id: '6674a0b1c9d7e2f5a3b4c5b3' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5b4',
    title: 'General Cleaning',
    category: 'Cleaning',
    description: 'Deep cleaning and sanitization services',
    price: 399,
    rating: 4.7,
    reviews: 55,
    provider: { name: 'Clean Masters', _id: '6674a0b1c9d7e2f5a3b4c5b5' },
  },
];

export const ServicesPage = () => {
  const [services, setServices] = useState(DUMMY_SERVICES);
  const [filteredServices, setFilteredServices] = useState(DUMMY_SERVICES);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const searchDebounceRef = useRef(null);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    // Debounce the filtering to only update services part (not whole page)
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    searchDebounceRef.current = setTimeout(() => {
      applyFilters();
    }, 300);

    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, [search, category, services]);

  const applyFilters = () => {
    let filtered = services;

    // Filter by search term
    if (search.trim()) {
      filtered = filtered.filter((service) =>
        service.title.toLowerCase().includes(search.toLowerCase()) ||
        service.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filter by category
    if (category) {
      filtered = filtered.filter((service) => service.category === category);
    }

    setFilteredServices(filtered);
  };

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await serviceService.getAllServices({});
      const loadedServices = Array.isArray(response)
        ? response
        : response?.data || response?.services || [];
      
      // Merge unique dummy services so the catalog is always rich
      const merged = [...loadedServices];
      DUMMY_SERVICES.forEach(ds => {
        if (!merged.some(ms => ms._id === ds._id)) {
          merged.push(ds);
        }
      });

      setServices(merged);
      setFilteredServices(merged);
    } catch (error) {
      setServices(DUMMY_SERVICES);
      setFilteredServices(DUMMY_SERVICES);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = (service) => {
    if (!isAuthenticated) {
      toast.error('Please login to book a service');
      navigate('/login');
      return;
    }
    navigate(`/services/${service._id}`);
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Filters - Fixed position, won't reload on filter change */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-8"
        >
          <h2 className="text-xl font-bold text-white mb-4">Search Services</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Search"
              placeholder="Search by name or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={[
                { label: 'All Categories', value: '' },
                ...SERVICE_CATEGORIES.map((cat) => ({ label: cat, value: cat })),
              ]}
            />
          </div>
        </motion.div>

        {/* Services Grid - Only this updates on filter change */}
        {loading ? (
          <Loader fullScreen />
        ) : filteredServices.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-gray-400">No services found matching your criteria</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service, idx) => (
              <motion.div
                key={service._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <ServiceCard service={service} onBook={handleBook} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};
