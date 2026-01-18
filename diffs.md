# Pairwise Diffs

## v_negative_0.js vs v_negative_1.js

## v_negative_1.js vs v_negative_2.js
--- v_negative_1.js	2026-01-18 09:10:10
+++ v_negative_2.js	2026-01-18 09:10:29
@@ -16,7 +16,7 @@
     const [isExporting, setIsExporting] = useState(false);
     const [libraryLoaded, setLibraryLoaded] = useState(false);
 
-    // Load html2canvas dynamically for the high-res conversion
+    // Load html2canvas dynamically
     useEffect(() => {
         const script = document.createElement('script');
         script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
@@ -24,13 +24,11 @@
         script.onload = () => setLibraryLoaded(true);
         document.body.appendChild(script);
         return () => {
-            if (document.body.contains(script)) {
-                document.body.removeChild(script);
-            }
+            document.body.removeChild(script);
         };
     }, []);
 
-    // Data from Panel A
+    // Data extracted from the image (Panel A: Baseline Thresholds)
     const rawData = [
         { label: 'Top 10%', count: 23866300, threshold: 617000 },
         { label: 'Top 1%', count: 2386600, threshold: 3520000 },
@@ -53,57 +51,45 @@
         }));
     }, []);
 
-    /**
-     * High-Fidelity Export:
-     * Simulates a PDF print layout and converts that high-resolution 
-     * render into a PNG file.
-     */
-    const handleHighResExport = async () => {
+    const handleExport = async () => {
         if (!libraryLoaded || !window.html2canvas) return;
 
         setIsExporting(true);
-
-        // Brief delay to ensure UI transitions before capture
+        // Short timeout to allow UI state change (hiding the button) to render
         setTimeout(async () => {
             try {
-                const element = cardRef.current;
-
-                // Use html2canvas with specific "Print Quality" settings
-                const canvas = await window.html2canvas(element, {
-                    scale: 3, // 3x scale for "Print to PDF" level of detail
+                const canvas = await window.html2canvas(cardRef.current, {
+                    scale: 2, // Higher quality
                     useCORS: true,
                     logging: false,
-                    backgroundColor: '#ffffff',
-                    windowWidth: 1200, // Standardize width for consistent layout
-                    onclone: (clonedDoc) => {
-                        // Hide export button in the clone used for the image
-                        const btn = clonedDoc.getElementById('export-button-container');
-                        if (btn) btn.style.display = 'none';
-                    }
+                    backgroundColor: '#f8fafc' // Matches slate-50 background
                 });
 
-                const image = canvas.toDataURL("image/png", 1.0);
+                const image = canvas.toDataURL("image/png");
                 const link = document.createElement('a');
                 link.href = image;
-                link.download = `Wealth_Distribution_Report_${new Date().toISOString().split('T')[0]}.png`;
+                link.download = `wealth-distribution-pareto-${new Date().toISOString().split('T')[0]}.png`;
                 link.click();
             } catch (err) {
-                console.error("High-fidelity conversion failed:", err);
+                console.error("Export failed", err);
             } finally {
                 setIsExporting(false);
             }
-        }, 150);
+        }, 100);
     };
 
     const CustomTooltip = ({ active, payload }) => {
         if (active && payload && payload.length) {
             const info = payload[0].payload;
             return (
-                <div className="bg-white p-4 border border-gray-200 shadow-xl rounded-lg">
+                <div className="bg-white p-4 border border-gray-200 shadow-lg rounded-lg">
                     <p className="font-bold text-indigo-600 mb-1">{info.label}</p>
                     <div className="text-sm text-gray-600 space-y-1">
-                        <p><span className="font-semibold">Rank:</span> {info.formattedCount}</p>
+                        <p><span className="font-semibold">Rank:</span> {info.formattedCount} people</p>
                         <p><span className="font-semibold">Threshold:</span> {info.formattedWealth}</p>
+                        <hr className="my-2" />
+                        <p><span className="font-semibold">Log₁₀(Rank):</span> {info.logRank.toFixed(3)}</p>
+                        <p><span className="font-semibold">Log₁₀(Wealth):</span> {info.logWealth.toFixed(3)}</p>
                     </div>
                 </div>
             );
@@ -112,142 +98,137 @@
     };
 
     return (
-        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4 md:p-12 font-sans text-slate-900">
-            {/* The Printable Container */}
-            <div
-                ref={cardRef}
-                className="w-full max-w-4xl bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden"
-                style={{ minWidth: '800px' }} // Ensure a stable width for the print-conversion
-            >
-                {/* Document Header */}
-                <div className="p-8 border-b-2 border-indigo-500 bg-slate-50">
-                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">
-                        Wealth Concentration Analysis
-                    </h1>
-                    <p className="text-slate-500 mt-2 font-medium">
-                        Subject: Log(Rank) vs Log(Wealth Threshold) Distribution
-                    </p>
-                    <div className="mt-4 flex gap-4 text-xs text-slate-400 uppercase tracking-widest font-bold">
-                        <span>Year: 2016</span>
-                        <span>Data Source: SCF (Federal Reserve)</span>
-                    </div>
+        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4 md:p-8">
+            <div ref={cardRef} className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden">
+                {/* Header */}
+                <div className="p-6 border-b border-gray-100 bg-indigo-50">
+                    <h1 className="text-2xl font-bold text-gray-800">Pareto Distribution Analysis</h1>
+                    <p className="text-gray-600 mt-1">Log(Rank) vs Log(Wealth Threshold) - 2016 Data</p>
                 </div>
 
-                {/* Chart Section */}
-                <div className="p-8">
-                    <div className="h-[450px] w-full">
-                        <ResponsiveContainer width="100%" height="100%">
-                            <ScatterChart margin={{ top: 20, right: 30, bottom: 40, left: 60 }}>
-                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
-                                <XAxis
-                                    type="number"
-                                    dataKey="logRank"
-                                    domain={['auto', 'auto']}
-                                    tick={{ fill: '#64748b', fontSize: 12 }}
-                                >
-                                    <Label value="Log₁₀(Rank)" offset={-25} position="insideBottom" style={{ fill: '#1e293b', fontWeight: 700 }} />
-                                </XAxis>
-                                <YAxis
-                                    type="number"
-                                    dataKey="logWealth"
-                                    domain={['auto', 'auto']}
-                                    tick={{ fill: '#64748b', fontSize: 12 }}
-                                >
-                                    <Label value="Log₁₀(Wealth)" angle={-90} position="insideLeft" style={{ textAnchor: 'middle', fill: '#1e293b', fontWeight: 700 }} />
-                                </YAxis>
-                                <Tooltip content={<CustomTooltip />} />
-                                <Scatter name="Wealth" data={data} fill="#4f46e5" line={{ stroke: '#4f46e5', strokeWidth: 3 }}>
-                                    {data.map((entry, index) => (
-                                        <Cell key={`cell-${index}`} fill="#4f46e5" stroke="#ffffff" strokeWidth={3} />
-                                    ))}
-                                </Scatter>
-                            </ScatterChart>
-                        </ResponsiveContainer>
-                    </div>
+                {/* Chart Container */}
+                <div className="h-[500px] w-full p-4">
+                    <ResponsiveContainer width="100%" height="100%">
+                        <ScatterChart margin={{ top: 40, right: 40, bottom: 40, left: 60 }}>
+                            <CartesianGrid strokeDasharray="3 3" vertical={true} stroke="#f0f0f0" />
+
+                            <XAxis
+                                type="number"
+                                dataKey="logRank"
+                                name="Log Rank"
+                                domain={['auto', 'auto']}
+                                tick={{ fill: '#4b5563' }}
+                                tickCount={6}
+                            >
+                                <Label value="Log₁₀(Rank) [Count of Individuals]" offset={-25} position="insideBottom" style={{ fill: '#374151', fontWeight: 600 }} />
+                            </XAxis>
+
+                            <YAxis
+                                type="number"
+                                dataKey="logWealth"
+                                name="Log Wealth"
+                                domain={['auto', 'auto']}
+                                tick={{ fill: '#4b5563' }}
+                            >
+                                <Label value="Log₁₀(Wealth) [USD $]" angle={-90} position="insideLeft" style={{ textAnchor: 'middle', fill: '#374151', fontWeight: 600 }} />
+                            </YAxis>
+
+                            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
+
+                            <Scatter name="Wealth Data" data={data} fill="#4f46e5" line={{ stroke: '#4f46e5', strokeWidth: 2 }}>
+                                {data.map((entry, index) => (
+                                    <Cell key={`cell-${index}`} fill="#4f46e5" stroke="#fff" strokeWidth={2} />
+                                ))}
+                            </Scatter>
+                        </ScatterChart>
+                    </ResponsiveContainer>
                 </div>
 
-                {/* Data Table */}
-                <div className="px-8 pb-8">
-                    <div className="overflow-hidden border border-gray-200 rounded-lg shadow-sm">
-                        <table className="min-w-full divide-y divide-gray-200">
-                            <thead className="bg-gray-50">
-                                <tr>
-                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Group</th>
-                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Wealth Threshold</th>
-                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider text-indigo-600">Log₁₀(W)</th>
-                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Rank (Count)</th>
-                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider text-indigo-600">Log₁₀(R)</th>
+                {/* Table/Data Summary */}
+                <div className="p-6 bg-gray-50 border-t border-gray-100 overflow-x-auto">
+                    <table className="min-w-full text-sm text-left">
+                        <thead>
+                            <tr className="text-gray-500 font-medium">
+                                <th className="pb-3 pr-4">Group</th>
+                                <th className="pb-3 pr-4">Threshold ($)</th>
+                                <th className="pb-3 pr-4">Log₁₀(Wealth)</th>
+                                <th className="pb-3 pr-4">Rank (Count)</th>
+                                <th className="pb-3">Log₁₀(Rank)</th>
+                            </tr>
+                        </thead>
+                        <tbody className="divide-y divide-gray-200">
+                            {data.map((row) => (
+                                <tr key={row.label} className="hover:bg-white transition-colors">
+                                    <td className="py-3 pr-4 font-semibold text-gray-800">{row.label}</td>
+                                    <td className="py-3 pr-4 text-gray-600">{row.formattedWealth}</td>
+                                    <td className="py-3 pr-4 font-mono text-xs text-indigo-600">{row.logWealth.toFixed(4)}</td>
+                                    <td className="py-3 pr-4 text-gray-600">{row.formattedCount}</td>
+                                    <td className="py-3 font-mono text-xs text-indigo-600">{row.logRank.toFixed(4)}</td>
                                 </tr>
-                            </thead>
-                            <tbody className="bg-white divide-y divide-gray-200">
-                                {data.map((row) => (
-                                    <tr key={row.label}>
-                                        <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-800">{row.label}</td>
-                                        <td className="px-6 py-4 whitespace-nowrap text-slate-600">{row.formattedWealth}</td>
-                                        <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-indigo-600 font-bold">{row.logWealth.toFixed(4)}</td>
-                                        <td className="px-6 py-4 whitespace-nowrap text-slate-600">{row.formattedCount}</td>
-                                        <td className="px-6 py-4 whitespace-nowrap font-mono text-xs text-indigo-600 font-bold">{row.logRank.toFixed(4)}</td>
-                                    </tr>
-                                ))}
-                            </tbody>
-                        </table>
-                    </div>
+                            ))}
+                        </tbody>
+                    </table>
                 </div>
 
-                {/* Document Footer / URLs */}
-                <div className="p-8 bg-slate-50 border-t border-gray-100">
-                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
-                        <div className="space-y-2">
-                            <span className="block font-bold text-slate-700">RESEARCH SUMMARY</span>
-                            <p className="text-slate-500 leading-relaxed font-medium">Top Wealth in America: New Estimates Under Heterogeneous Returns</p>
-                            <code className="block bg-white p-2 border border-slate-200 rounded break-all text-indigo-700">
+                {/* Footer with Insights and Full URLs */}
+                <div className="p-6 text-sm text-gray-500 border-t border-gray-100 bg-white">
+                    <p className="italic mb-6">
+                        Note: The nearly linear relationship on a log-log scale is characteristic of a Power Law distribution (Pareto's Law), indicating that wealth concentration is highly skewed toward the top percentiles.
+                    </p>
+
+                    <div className="space-y-4 pt-2 border-t border-gray-50">
+                        <div className="flex flex-col gap-1">
+                            <span className="font-bold text-gray-700">Research Summary:</span>
+                            <a
+                                href="https://economics.princeton.edu/working-papers/top-wealth-in-america-new-estimates-under-heterogenous-returns/#/"
+                                target="_blank"
+                                rel="noopener noreferrer"
+                                className="text-indigo-600 hover:text-indigo-800 transition-colors text-left font-medium"
+                            >
+                                Top Wealth in America: New Estimates Under Heterogeneous Returns
+                            </a>
+                            <code className="text-[10px] text-gray-400 break-all bg-gray-50 p-1 rounded border border-gray-100 mt-0.5">
                                 https://economics.princeton.edu/working-papers/top-wealth-in-america-new-estimates-under-heterogenous-returns/#/
                             </code>
                         </div>
-                        <div className="space-y-2">
-                            <span className="block font-bold text-slate-700">PUBLISHED STUDY (PDF)</span>
-                            <p className="text-slate-500 leading-relaxed font-medium">Taxation and the super-rich - SpringerLink</p>
-                            <code className="block bg-white p-2 border border-slate-200 rounded break-all text-indigo-700">
+                        <div className="flex flex-col gap-1">
+                            <span className="font-bold text-gray-700">Published Study (PDF):</span>
+                            <a
+                                href="https://link.springer.com/content/pdf/10.1007/s10797-019-09578-1.pdf"
+                                target="_blank"
+                                rel="noopener noreferrer"
+                                className="text-indigo-600 hover:text-indigo-800 transition-colors text-left font-medium"
+                            >
+                                Taxation and the super-rich
+                            </a>
+                            <code className="text-[10px] text-gray-400 break-all bg-gray-50 p-1 rounded border border-gray-100 mt-0.5">
                                 https://link.springer.com/content/pdf/10.1007/s10797-019-09578-1.pdf
                             </code>
                         </div>
                     </div>
 
-                    <div className="mt-8 pt-6 border-t border-slate-200 text-slate-400 text-xs text-center italic">
-                        This report represents a Power Law distribution analysis of American wealth concentration as of the 2016 SCF dataset.
-                    </div>
-
-                    {/* Action Button - Hides during "Print" conversion */}
-                    <div id="export-button-container" className="mt-8 flex justify-end no-print">
-                        <button
-                            onClick={handleHighResExport}
-                            disabled={!libraryLoaded || isExporting}
-                            className={`flex items-center gap-2 px-6 py-3 rounded-full text-white font-bold transition-all shadow-lg hover:shadow-indigo-200 active:scale-95 ${libraryLoaded && !isExporting ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-400 cursor-not-allowed'
-                                }`}
-                        >
-                            {isExporting ? (
-                                <>
-                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
-                                    Converting to High-Res PNG...
-                                </>
-                            ) : (
-                                <>
-                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
-                                    Generate Print PNG
-                                </>
-                            )}
-                        </button>
-                    </div>
+                    {/* Export Action */}
+                    {!isExporting && (
+                        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
+                            <button
+                                onClick={handleExport}
+                                disabled={!libraryLoaded}
+                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium transition-all shadow-md active:scale-95 ${libraryLoaded ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-400 cursor-not-allowed'
+                                    }`}
+                            >
+                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
+                                {libraryLoaded ? 'Download as PNG' : 'Loading library...'}
+                            </button>
+                        </div>
+                    )}
                 </div>
             </div>
 
-            {/* Exporting Overlay */}
             {isExporting && (
-                <div className="fixed inset-0 bg-white/80 backdrop-blur-md flex items-center justify-center z-50">
-                    <div className="text-center">
-                        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
-                        <h2 className="text-xl font-bold text-slate-800">Processing Document</h2>
-                        <p className="text-slate-500">Rendering high-fidelity print layout to image...</p>
+                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
+                    <div className="bg-white p-6 rounded-xl shadow-2xl flex items-center gap-4">
+                        <div className="w-6 h-6 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
+                        <p className="font-semibold text-gray-700">Generating image...</p>
                     </div>
                 </div>
             )}

## v_negative_2.js vs v_negative_3.js
--- v_negative_2.js	2026-01-18 09:10:29
+++ v_negative_3.js	2026-01-18 09:10:44
@@ -1,4 +1,4 @@
-import React, { useMemo, useRef, useState, useEffect } from 'react';
+import React, { useMemo } from 'react';
 import {
     ScatterChart,
     Scatter,
@@ -12,22 +12,6 @@
 } from 'recharts';
 
 const App = () => {
-    const cardRef = useRef(null);
-    const [isExporting, setIsExporting] = useState(false);
-    const [libraryLoaded, setLibraryLoaded] = useState(false);
-
-    // Load html2canvas dynamically
-    useEffect(() => {
-        const script = document.createElement('script');
-        script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
-        script.async = true;
-        script.onload = () => setLibraryLoaded(true);
-        document.body.appendChild(script);
-        return () => {
-            document.body.removeChild(script);
-        };
-    }, []);
-
     // Data extracted from the image (Panel A: Baseline Thresholds)
     const rawData = [
         { label: 'Top 10%', count: 23866300, threshold: 617000 },
@@ -37,6 +21,7 @@
         { label: 'Top 0.001%', count: 2400, threshold: 362825000 },
     ];
 
+    // Calculate Log10 values for plotting
     const data = useMemo(() => {
         return rawData.map(item => ({
             ...item,
@@ -51,33 +36,7 @@
         }));
     }, []);
 
-    const handleExport = async () => {
-        if (!libraryLoaded || !window.html2canvas) return;
-
-        setIsExporting(true);
-        // Short timeout to allow UI state change (hiding the button) to render
-        setTimeout(async () => {
-            try {
-                const canvas = await window.html2canvas(cardRef.current, {
-                    scale: 2, // Higher quality
-                    useCORS: true,
-                    logging: false,
-                    backgroundColor: '#f8fafc' // Matches slate-50 background
-                });
-
-                const image = canvas.toDataURL("image/png");
-                const link = document.createElement('a');
-                link.href = image;
-                link.download = `wealth-distribution-pareto-${new Date().toISOString().split('T')[0]}.png`;
-                link.click();
-            } catch (err) {
-                console.error("Export failed", err);
-            } finally {
-                setIsExporting(false);
-            }
-        }, 100);
-    };
-
+    // Custom Tooltip component
     const CustomTooltip = ({ active, payload }) => {
         if (active && payload && payload.length) {
             const info = payload[0].payload;
@@ -99,7 +58,7 @@
 
     return (
         <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4 md:p-8">
-            <div ref={cardRef} className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden">
+            <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden">
                 {/* Header */}
                 <div className="p-6 border-b border-gray-100 bg-indigo-50">
                     <h1 className="text-2xl font-bold text-gray-800">Pareto Distribution Analysis</h1>
@@ -170,12 +129,11 @@
                     </table>
                 </div>
 
-                {/* Footer with Insights and Full URLs */}
+                {/* Footer with Insights and Full URLs for screenshot viability */}
                 <div className="p-6 text-sm text-gray-500 border-t border-gray-100 bg-white">
                     <p className="italic mb-6">
                         Note: The nearly linear relationship on a log-log scale is characteristic of a Power Law distribution (Pareto's Law), indicating that wealth concentration is highly skewed toward the top percentiles.
                     </p>
-
                     <div className="space-y-4 pt-2 border-t border-gray-50">
                         <div className="flex flex-col gap-1">
                             <span className="font-bold text-gray-700">Research Summary:</span>
@@ -206,32 +164,8 @@
                             </code>
                         </div>
                     </div>
-
-                    {/* Export Action */}
-                    {!isExporting && (
-                        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
-                            <button
-                                onClick={handleExport}
-                                disabled={!libraryLoaded}
-                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium transition-all shadow-md active:scale-95 ${libraryLoaded ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-400 cursor-not-allowed'
-                                    }`}
-                            >
-                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
-                                {libraryLoaded ? 'Download as PNG' : 'Loading library...'}
-                            </button>
-                        </div>
-                    )}
                 </div>
             </div>
-
-            {isExporting && (
-                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
-                    <div className="bg-white p-6 rounded-xl shadow-2xl flex items-center gap-4">
-                        <div className="w-6 h-6 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
-                        <p className="font-semibold text-gray-700">Generating image...</p>
-                    </div>
-                </div>
-            )}
         </div>
     );
 };

## v_negative_3.js vs v_negative_4.js
--- v_negative_3.js	2026-01-18 09:10:44
+++ v_negative_4.js	2026-01-18 09:11:42
@@ -150,9 +150,9 @@
                             </code>
                         </div>
                         <div className="flex flex-col gap-1">
-                            <span className="font-bold text-gray-700">Published Study (PDF):</span>
+                            <span className="font-bold text-gray-700">Published Study:</span>
                             <a
-                                href="https://link.springer.com/content/pdf/10.1007/s10797-019-09578-1.pdf"
+                                href="https://link.springer.com/article/10.1007/s10797-019-09578-1"
                                 target="_blank"
                                 rel="noopener noreferrer"
                                 className="text-indigo-600 hover:text-indigo-800 transition-colors text-left font-medium"
@@ -160,7 +160,7 @@
                                 Taxation and the super-rich
                             </a>
                             <code className="text-[10px] text-gray-400 break-all bg-gray-50 p-1 rounded border border-gray-100 mt-0.5">
-                                https://link.springer.com/content/pdf/10.1007/s10797-019-09578-1.pdf
+                                https://link.springer.com/article/10.1007/s10797-019-09578-1
                             </code>
                         </div>
                     </div>
