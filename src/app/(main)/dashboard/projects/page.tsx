'use client';

import { useState, useEffect } from 'react';
import { 
  PlusCircle, 
  Eye, 
  Edit, 
  Trash2, 
  Calendar,
  Globe,
  Target,
  ExternalLink
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase, safeAuthOperation } from '@/lib/supabaseClient';
import Link from 'next/link';

interface Project {
  id: string;
  project_name: string;
  subaccount_id: string;
  website_url: string;
  conversion_urls: string;
  site_type: 'lead-gen' | 'ecommerce';
  created_at: string;
  updated_at: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchProjects();
    
    // Check for success message from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const message = urlParams.get('message');
    if (message) {
      setSuccessMessage(decodeURIComponent(message));
      // Clear message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
    }
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      
      // Get current user
      const { data: { user }, error: userError } = await safeAuthOperation(() =>
        supabase.auth.getUser()
      );

      if (userError || !user) {
        setError('Please login to view projects');
        return;
      }

      // Fetch user's projects
      const { data, error } = await safeAuthOperation(() =>
        supabase
          .from('tracking_projects')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
      );

      if (error) {
        console.error('Error fetching projects:', error);
        setError('Failed to load projects');
      } else {
        setProjects(data || []);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSiteTypeColor = (siteType: string) => {
    return siteType === 'lead-gen' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
  };

  const getSiteTypeIcon = (siteType: string) => {
    return siteType === 'lead-gen' ? <Target className="h-4 w-4" /> : <Globe className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2 text-muted-foreground">Loading projects...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                <Target className="h-8 w-8 text-primary" />
                My Tracking Projects
              </h1>
              <p className="text-muted-foreground mt-2">
                View and manage all your tracking projects
              </p>
            </div>
            <Link href="/dashboard/quick-create">
              <Button className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground">
                <PlusCircle className="h-4 w-4 mr-2" />
                Create New Project
              </Button>
            </Link>
          </div>
        </div>

        {/* Success Message Display */}
        {successMessage && (
          <div className="mb-6">
            <Alert className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
              <AlertDescription className="text-green-800 dark:text-green-200">
                {successMessage}
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mb-6">
            <Alert className="border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800">
              <AlertDescription className="text-red-800 dark:text-red-200">
                {error}
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Projects Grid */}
        {projects.length === 0 ? (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <Target className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No projects yet</h3>
              <p className="text-muted-foreground mb-6">
                Create your first tracking project to get started
              </p>
              <Link href="/dashboard/quick-create">
                <Button className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Create Your First Project
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="shadow-lg border-border bg-card/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg text-foreground line-clamp-2">
                        {project.project_name}
                      </CardTitle>
                      <CardDescription className="text-muted-foreground mt-1">
                        ID: {project.id.slice(0, 8)}...
                      </CardDescription>
                    </div>
                    <Badge className={`${getSiteTypeColor(project.site_type)} flex items-center gap-1`}>
                      {getSiteTypeIcon(project.site_type)}
                      {project.site_type === 'lead-gen' ? 'Lead Gen' : 'E-commerce'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Project Details */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Subaccount:</span>
                      <span className="font-medium text-foreground">{project.subaccount_id}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Website:</span>
                      <a 
                        href={project.website_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="font-medium text-primary hover:underline flex items-center gap-1"
                      >
                        {project.website_url.replace(/^https?:\/\//, '')}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    <div className="flex items-start gap-2 text-sm">
                      <span className="text-muted-foreground">Conversions:</span>
                      <span className="font-medium text-foreground text-xs">
                        {project.conversion_urls.split(',').length} URL{project.conversion_urls.split(',').length !== 1 ? 's' : ''}
                      </span>
                    </div>

                                         <div className="flex items-center gap-2 text-sm">
                       <Calendar className="h-4 w-4 text-muted-foreground" />
                       <span className="text-muted-foreground">Created:</span>
                       <span className="font-medium text-foreground">{formatDate(project.created_at)}</span>
                     </div>

                     <div className="flex items-center gap-2 text-sm">
                       <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                       <span className="text-muted-foreground">Status:</span>
                       <span className="font-medium text-green-600">Active</span>
                     </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Stats Summary */}
        {projects.length > 0 && (
          <div className="mt-8">
            <Card className="shadow-lg border-border bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Project Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{projects.length}</div>
                    <div className="text-sm text-muted-foreground">Total Projects</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {projects.filter(p => p.site_type === 'lead-gen').length}
                    </div>
                    <div className="text-sm text-muted-foreground">Lead Generation</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {projects.filter(p => p.site_type === 'ecommerce').length}
                    </div>
                    <div className="text-sm text-muted-foreground">E-commerce</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
