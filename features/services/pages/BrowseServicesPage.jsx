import React, { useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SearchIcon from '@mui/icons-material/Search';
import { useServicesList } from '../hooks/useServicesList.js';
import { ServiceCard } from '../components/ServiceCard.jsx';
import { ServiceFilters } from '../components/ServiceFilters.jsx';
import { LoadingSpinner, EmptyState, ErrorMessage, PageContainer } from '../../../components/index.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';

export function BrowseServicesPage() {
  usePageTitle('Browse services');
  const { services, loading, error, refetch } = useServicesList();
  const [filters, setFilters] = useState({ search: '', category: '' });
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase();
    const category = filters.category.trim().toLowerCase();
    return services.filter((s) => {
      const matchesTerm =
        !term ||
        s.title.toLowerCase().includes(term) ||
        s.description.toLowerCase().includes(term);
      const matchesCategory =
        !category || (s.category || '').toLowerCase() === category;
      return matchesTerm && matchesCategory;
    });
  }, [services, filters]);

  if (loading) {
    return <LoadingSpinner message="Loading services…" fullPage />;
  }

  return (
    <PageContainer
      maxWidth={1100}
      title="Browse services"
      subtitle="Find help from other Taibah University students — tutoring, programming, design, and more."
      icon={<SearchIcon />}
      actions={
        <Button
          variant="contained"
          component={RouterLink}
          to="/services/create"
          startIcon={<AddCircleOutlineIcon />}
          size="small"
        >
          Create service
        </Button>
      }
    >
      {error && (
        <ErrorMessage message={error} onRetry={refetch} sx={{ mb: 2 }} />
      )}

      <Box sx={{ mb: 2 }}>
        <ServiceFilters
          search={filters.search}
          category={filters.category}
          onChange={setFilters}
        />
      </Box>

      {filtered.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Be the first to create a service for the community."
        />
      ) : (
        <Grid container spacing={2}>
          {filtered.map((s) => (
            <Grid key={s.serviceId} item xs={12} sm={6} md={4}>
              <ServiceCard
                service={s}
                onClick={() => navigate(`/services/${s.serviceId}`)}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </PageContainer>
  );
}

