import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, CheckCircle, AlertCircle, RefreshCw, FileSpreadsheet } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function ImaginitPipelineUpload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setFile(f);
      setResult(null);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    setError(null);

    // Upload the file first, then pass the URL to the backend function
    const { file_url } = await base44.integrations.Core.UploadFile({ file });

    const response = await base44.functions.invoke("importImaginitPipeline", { file_url });
    const data = response.data;
    setLoading(false);

    if (data.success) {
      setResult(data);
      setFile(null);
      document.getElementById("imaginit-file-input").value = "";
    } else {
      setError(data.error || "Import failed");
    }
  };

  return (
    <Card className="border-2 border-dashed border-orange-200 bg-orange-50/30">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg">
            <FileSpreadsheet className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <CardTitle className="text-base">IMAGINiT Pipeline Import</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Upload the weekly Salesforce pipeline XLSX report — duplicates will be updated automatically.
            </p>
          </div>
          <Badge className="ml-auto bg-orange-100 text-orange-700 border-orange-200">IMAGINiT</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="border-2 border-dashed border-orange-200 rounded-lg p-6 text-center cursor-pointer hover:bg-orange-50 transition-colors"
          onClick={() => document.getElementById("imaginit-file-input").click()}
        >
          <Upload className="w-8 h-8 text-orange-400 mx-auto mb-2" />
          {file ? (
            <p className="text-sm font-medium text-orange-700">{file.name}</p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Click to select an <strong>.xlsx</strong> pipeline file
            </p>
          )}
          <input
            id="imaginit-file-input"
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {result && (
          <div className="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-green-800">{result.message}</p>
              <p className="text-green-600 mt-0.5">
                {result.total_accounts} unique accounts processed
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <Button
          onClick={handleUpload}
          disabled={!file || loading}
          className="w-full bg-orange-600 hover:bg-orange-700"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Importing...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Import Pipeline
            </>
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          Groups line items by <code className="bg-muted px-1 rounded">ID18</code> — each unique Salesforce account becomes one deal. Re-uploading updates existing records.
        </p>
      </CardContent>
    </Card>
  );
}