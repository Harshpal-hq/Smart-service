import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Loader } from '../../components/loaders/Loader';
import { Select } from '../../components/ui/Select';
import { providerService } from '../../services/provider.service';
import { serviceService } from '../../services/service.service';
import { SERVICE_CATEGORIES } from '../../utils/constants';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import { useDummyData } from '../../hooks/useDummyData';

export const ProviderServicesPage = () => {
  const [services, setServices] = useState([]);
  const mergedServices = useDummyData(services, 'services');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    images: ''
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await providerService.getProviderServices();
      const servicesArray = Array.isArray(response)
        ? response
        : response?.data || response?.services || [];
      setServices(servicesArray);
    } catch (error) {
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const startEdit = (service) => {
    setEditingServiceId(service._id);
    setFormData({
      title: service.title || '',
      description: service.description || '',
      category: service.category || '',
      price: service.price || '',
      images: Array.isArray(service.images) ? service.images.join(', ') : ''
    });
    setShowForm(true);
  };

  const handleToggleActive = async (service) => {
    try {
      await serviceService.updateService(service._id, { isActive: !service.isActive });
      toast.success(`Service is now ${!service.isActive ? 'active' : 'inactive'}`);
      fetchServices();
    } catch (error) {
      toast.error('Failed to update service status');
    }
  };

  const handleDelete = async (serviceId) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    try {
      await serviceService.deleteService(serviceId);
      toast.success('Service deleted successfully');
      fetchServices();
    } catch (error) {
      toast.error('Failed to delete service');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const imagesArray = formData.images
        ? formData.images.split(',').map((img) => img.trim()).filter((img) => img !== '')
        : [];

      const payload = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        price: Number(formData.price),
        images: imagesArray
      };

      if (editingServiceId) {
        await serviceService.updateService(editingServiceId, payload);
        toast.success('Service updated successfully');
      } else {
        await serviceService.createService(payload);
        toast.success('Service created successfully');
      }

      setFormData({ title: '', description: '', category: '', price: '', images: '' });
      setEditingServiceId(null);
      setShowForm(false);
      fetchServices();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save service');
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) return <DashboardLayout><Loader fullScreen /></DashboardLayout>;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">My Services</h1>
            <p className="text-gray-400 text-sm mt-1">Manage and edit your offered service catalog.</p>
          </div>
          <button
            onClick={() => {
              setEditingServiceId(null);
              setFormData({ title: '', description: '', category: '', price: '', images: '' });
              setShowForm(!showForm);
            }}
            className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2.5 rounded-lg text-white font-semibold flex items-center gap-2 transition shadow-md shadow-indigo-900/20 text-sm"
          >
            <FaPlus /> {showForm ? 'Hide Form' : 'Add Service'}
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <motion.form
            onSubmit={handleSubmit}
            className="bg-gray-800 rounded-xl border border-gray-700 p-6 space-y-6"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3 className="text-lg font-bold text-white">
              {editingServiceId ? 'Edit Offered Service' : 'Add New Offered Service'}
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-400">Service Title *</label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Premium Bathroom Cleaning"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm"
                />
              </div>
              <Select
                label="Category *"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                options={SERVICE_CATEGORIES.map((cat) => ({ label: cat, value: cat }))}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-gray-400">Description *</label>
              <textarea
                name="description"
                placeholder="Provide a detailed description of the tasks included in this service..."
                value={formData.description}
                onChange={handleChange}
                rows={4}
                required
                className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-400">Price (INR) *</label>
                <input
                  type="number"
                  name="price"
                  placeholder="e.g. 799"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-gray-400">Image URLs (comma-separated)</label>
                <input
                  type="text"
                  name="images"
                  placeholder="e.g. https://url1.com, https://url2.com"
                  value={formData.images}
                  onChange={handleChange}
                  className="rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingServiceId(null);
                }}
                className="px-5 py-2.5 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-700 transition font-semibold text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formLoading}
                className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2.5 rounded-lg text-white font-semibold transition disabled:opacity-50 text-sm"
              >
                {formLoading ? 'Saving...' : editingServiceId ? 'Update Service' : 'Create Service'}
              </button>
            </div>
          </motion.form>
        )}

        {/* Services List */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mergedServices.length === 0 ? (
            <div className="col-span-full bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
              <p className="text-gray-400 text-lg">No services found. Create your first one!</p>
            </div>
          ) : (
            mergedServices.map((service) => (
              <motion.div
                key={service._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden hover:border-indigo-500 transition shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-video bg-gray-900 flex items-center justify-center relative">
                    {service.images?.[0] ? (
                      <img src={service.images[0]} alt={service.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-gray-600 text-sm">No image provided</div>
                    )}
                    <span className="absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-950/80 text-indigo-400 border border-indigo-500/20">
                      {service.category}
                    </span>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-white text-lg line-clamp-1">{service.title}</h3>
                    </div>
                    <p className="text-gray-400 text-xs line-clamp-3 leading-relaxed">{service.description}</p>
                  </div>
                </div>

                <div className="p-6 pt-0 space-y-4">
                  <div className="flex justify-between items-center border-t border-gray-700/50 pt-4">
                    <span className="text-green-400 font-bold text-xl">₹{service.price}</span>
                    <span className="text-yellow-400 text-sm flex items-center gap-1 font-semibold">
                      ⭐ {service.rating ? Number(service.rating).toFixed(1) : '5.0'}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => startEdit(service)}
                      className="flex-1 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition"
                    >
                      <FaEdit /> Edit
                    </button>
                    <button
                      onClick={() => handleToggleActive(service)}
                      className="px-3 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-700 transition"
                      title={service.isActive ? 'Deactivate Service' : 'Activate Service'}
                    >
                      {service.isActive ? <FaToggleOn className="text-green-400 text-lg" /> : <FaToggleOff className="text-gray-500 text-lg" />}
                    </button>
                    <button
                      onClick={() => handleDelete(service._id)}
                      className="px-3 py-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 transition"
                      title="Delete Service"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
};
