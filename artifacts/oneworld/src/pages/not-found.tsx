import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Home } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link } from "wouter";
import PublicLayout from "@/components/layout/PublicLayout";

export default function NotFound() {
  return (
    <PublicLayout>
      <div className="min-h-[60vh] w-full flex items-center justify-center bg-gray-50">
        <Helmet>
          <title>Page Not Found | One World Van Lines</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="flex mb-4 gap-2">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <h1 className="text-2xl font-bold text-gray-900">404 — Page Not Found</h1>
            </div>

            <p className="mt-4 text-sm text-gray-600">
              Sorry, the page you're looking for doesn't exist or may have moved.
            </p>

            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <Home className="h-4 w-4" />
              Back to homepage
            </Link>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
