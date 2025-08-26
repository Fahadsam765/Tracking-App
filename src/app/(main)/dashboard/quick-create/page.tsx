'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  PlusCircle, 
  Target, 
  Settings, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase, safeAuthOperation } from '@/lib/supabaseClient';

// Client-only wrapper to prevent hydration issues
function ClientOnly({ children }: { children: React.ReactNode }) {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return null;
  }

  return children;
}

// eslint-disable-next-line complexity, max-lines
function QuickCreateForm() {
  const router = useRouter();
  
  // State management for form and UI
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  // Form field states
  const [projectName, setProjectName] = useState('');
  const [subaccountId, setSubaccountId] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [conversionUrls, setConversionUrls] = useState('');
  const [siteType, setSiteType] = useState('');

  /**
   * Handle form submission to create tracking project in Supabase
   * @param e - Form submission event
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setMessageType('');

    try {
      // Get current user
      const { data: { user }, error: userError } = await safeAuthOperation(() =>
        supabase.auth.getUser()
      );

      if (userError || !user) {
        setMessageType('error');
        setMessage('Please login to create a tracking project');
        return;
      }

      console.log('User authenticated:', user.id);

      // First, check if the table exists by trying to select from it
      const { error: tableCheckError } = await safeAuthOperation(() =>
        supabase
          .from('tracking_projects')
          .select('id')
          .limit(1)
      );

      if (tableCheckError) {
        console.error('Table check error:', tableCheckError);
        setMessageType('error');
        setMessage(`Database table not found. Please create the 'tracking_projects' table first. Error: ${tableCheckError.message}`);
        return;
      }

      console.log('Table exists, proceeding with insert...');

      // Check table structure and get column information
      const { data: tableInfo, error: tableInfoError } = await safeAuthOperation(() =>
        supabase
          .from('tracking_projects')
          .select('*')
          .limit(1)
      );

      if (tableInfoError) {
        console.error('Table structure check error:', tableInfoError);
        setMessageType('error');
        setMessage(`Table structure error: ${tableInfoError.message}. Please recreate the table with correct structure.`);
        return;
      } else {
        console.log('Table structure is accessible');
        if (tableInfo && tableInfo.length > 0) {
          console.log('Available columns:', Object.keys(tableInfo[0]));
        } else {
          console.log('Table exists but has no data');
        }
      }

      // Insert data into Supabase tracking_projects table
      const insertData = {
        user_id: user.id,
        project_name: projectName,
        subaccount_id: subaccountId,
        website_url: websiteUrl,
        conversion_urls: conversionUrls,
        site_type: siteType,
        created_at: new Date().toISOString()
      };

      console.log('Attempting to insert data:', insertData);

      const { data, error } = await safeAuthOperation(() =>
        supabase
          .from('tracking_projects')
          .insert([insertData])
          .select()
      );

      if (error) {
        console.error('Database insert error:', error);
        console.error('Error details:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        });
        setMessageType('error');
        setMessage(`Database error: ${error.message}. Code: ${error.code}`);
      } else {
        console.log('Project created successfully:', data);
        setMessageType('success');
        setMessage(`✅ Project "${projectName}" successfully created! Project ID: ${data[0].id}`);
        
        // Redirect to projects page with success message after 3 seconds
        setTimeout(() => {
          const successMsg = encodeURIComponent(`✅ Project "${projectName}" successfully created!`);
          router.push(`/dashboard/projects?message=${successMsg}`);
        }, 3000);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      setMessageType('error');
      setMessage(`An unexpected error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <PlusCircle className="h-8 w-8 text-primary" />
            Quick Create Tracking Project
          </h1>
          <p className="text-muted-foreground mt-2">
            Create a new tracking project and store it in your database
          </p>
        </div>

        {/* Main Form Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Card */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-border bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl text-foreground">
                  <Settings className="h-5 w-5 text-primary" />
                  Project Details
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Fill in the details to create your tracking project
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6" suppressHydrationWarning>
                  {/* Project Name Field */}
                  <div className="space-y-2">
                    <Label htmlFor="projectName" className="text-sm font-medium text-foreground">
                      Project Name *
                    </Label>
                    <Input
                      id="projectName"
                      type="text"
                      placeholder="e.g., Main Website Tracking"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      required
                      className="border-border focus:border-primary focus:ring-primary bg-background text-foreground"
                    />
                  </div>

                  {/* GHL Subaccount ID Field */}
                  <div className="space-y-2">
                    <Label htmlFor="subaccountId" className="text-sm font-medium text-foreground">
                      GHL Subaccount ID *
                    </Label>
                    <Input
                      id="subaccountId"
                      type="text"
                      placeholder="e.g., abc123xyz"
                      value={subaccountId}
                      onChange={(e) => setSubaccountId(e.target.value)}
                      required
                      className="border-border focus:border-primary focus:ring-primary bg-background text-foreground"
                    />
                  </div>

                  {/* Website URL Field */}
                  <div className="space-y-2">
                    <Label htmlFor="websiteUrl" className="text-sm font-medium text-foreground">
                      Website URL *
                    </Label>
                    <Input
                      id="websiteUrl"
                      type="url"
                      placeholder="e.g., https://example.com"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      required
                      className="border-border focus:border-primary focus:ring-primary bg-background text-foreground"
                    />
                  </div>

                  {/* Conversion URLs Field */}
                  <div className="space-y-2">
                    <Label htmlFor="conversionUrls" className="text-sm font-medium text-foreground">
                      Conversion URLs *
                    </Label>
                    <Textarea
                      id="conversionUrls"
                      placeholder="e.g., https://example.com/thank-you, https://example.com/checkout"
                      value={conversionUrls}
                      onChange={(e) => setConversionUrls(e.target.value)}
                      required
                      className="border-border focus:border-primary focus:ring-primary bg-background text-foreground min-h-[80px]"
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter URLs separated by commas where conversions should be tracked
                    </p>
                  </div>

                  {/* Site Type Field */}
                  <div className="space-y-2">
                    <Label htmlFor="siteType" className="text-sm font-medium text-foreground">
                      Site Type *
                    </Label>
                    <Select value={siteType} onValueChange={setSiteType} required>
                      <SelectTrigger className="border-border focus:border-primary focus:ring-primary bg-background text-foreground">
                        <SelectValue placeholder="Select site type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lead-gen">Lead Generation</SelectItem>
                        <SelectItem value="ecommerce">E-commerce</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={loading || !projectName || !subaccountId || !websiteUrl || !conversionUrls || !siteType}
                    className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-semibold py-3"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground"></div>
                        Creating Project...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <PlusCircle className="h-4 w-4" />
                        Create Tracking Project
                      </div>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Tips Section */}
        <div className="mt-8">
          <Card className="shadow-lg border-border bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg text-foreground">
                <Target className="h-5 w-5 text-orange-500" />
                Database Storage Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>All project data is stored securely in Supabase database</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Projects are linked to your user account</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>You can view and manage all your projects later</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Data is automatically backed up and secure</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Success/Error Message Display */}
        {message && (
          <div className="mt-6">
            <Alert className={messageType === 'success' ? 'border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800' : 'border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800'}>
              {messageType === 'success' ? (
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
              )}
              <AlertDescription className={messageType === 'success' ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}>
                {message}
              </AlertDescription>
            </Alert>
          </div>
        )}
      </div>
    </div>
  );
}

export default function QuickCreatePage() {
  return (
    <ClientOnly>
      <QuickCreateForm />
    </ClientOnly>
  );
}
