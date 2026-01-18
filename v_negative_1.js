import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Label,
    Cell
} from 'recharts';

const App = () => {
    const cardRef = useRef(null);
    const [isExporting, setIsExporting] = useState(false);
    const [libraryLoaded, setLibraryLoaded] = useState(false);

    // Load html2canvas dynamically
    useEffect(() => {
        const script = document.createElement('script');
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
        script.async = true;
        script.onload = () => setLibraryLoaded(true);
        document.body.appendChild(script);
        return () => {
            document.body.removeChild(script);
        };
    }, []);

    // Data extracted from the image (Panel A: Baseline Thresholds)
    const rawData = [
        { label: 'Top 10%', count: 23866300, threshold: 617000 },
        { label: 'Top 1%', count: 2386600, threshold: 3520000 },
        { label: 'Top 0.1%', count: 238700, threshold: 17200000 },
        { label: 'Top 0.01%', count: 23800, threshold: 77800000 },
        { label: 'Top 0.001%', count: 2400, threshold: 362825000 },
    ];

    const data = useMemo(() => {
        return rawData.map(item => ({
            ...item,
            logRank: Math.log10(item.count),
            logWealth: Math.log10(item.threshold),
            formattedWealth: new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0
            }).format(item.threshold),
            formattedCount: item.count.toLocaleString()
        }));
    }, []);

    const handleExport = async () => {
        if (!libraryLoaded || !window.html2canvas) return;

        setIsExporting(true);
        // Short timeout to allow UI state change (hiding the button) to render
        setTimeout(async () => {
            try {
                const canvas = await window.html2canvas(cardRef.current, {
                    scale: 2, // Higher quality
                    useCORS: true,
                    logging: false,
                    backgroundColor: '#f8fafc' // Matches slate-50 background
                });

                const image = canvas.toDataURL("image/png");
                const link = document.createElement('a');
                link.href = image;
                link.download = `wealth-distribution-pareto-${new Date().toISOString().split('T')[0]}.png`;
                link.click();
            } catch (err) {
                console.error("Export failed", err);
            } finally {
                setIsExporting(false);
            }
        }, 100);
    };

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const info = payload[0].payload;
            return (
                <div className="bg-white p-4 border border-gray-200 shadow-lg rounded-lg">
                    <p className="font-bold text-indigo-600 mb-1">{info.label}</p>
                    <div className="text-sm text-gray-600 space-y-1">
                        <p><span className="font-semibold">Rank:</span> {info.formattedCount} people</p>
                        <p><span className="font-semibold">Threshold:</span> {info.formattedWealth}</p>
                        <hr className="my-2" />
                        <p><span className="font-semibold">Log₁₀(Rank):</span> {info.logRank.toFixed(3)}</p>
                        <p><span className="font-semibold">Log₁₀(Wealth):</span> {info.logWealth.toFixed(3)}</p>
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-4 md:p-8">
            <div ref={cardRef} className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 bg-indigo-50">
                    <h1 className="text-2xl font-bold text-gray-800">Pareto Distribution Analysis</h1>
                    <p className="text-gray-600 mt-1">Log(Rank) vs Log(Wealth Threshold) - 2016 Data</p>
                </div>

                {/* Chart Container */}
                <div className="h-[500px] w-full p-4">
                    <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart margin={{ top: 40, right: 40, bottom: 40, left: 60 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={true} stroke="#f0f0f0" />

                            <XAxis
                                type="number"
                                dataKey="logRank"
                                name="Log Rank"
                                domain={['auto', 'auto']}
                                tick={{ fill: '#4b5563' }}
                                tickCount={6}
                            >
                                <Label value="Log₁₀(Rank) [Count of Individuals]" offset={-25} position="insideBottom" style={{ fill: '#374151', fontWeight: 600 }} />
                            </XAxis>

                            <YAxis
                                type="number"
                                dataKey="logWealth"
                                name="Log Wealth"
                                domain={['auto', 'auto']}
                                tick={{ fill: '#4b5563' }}
                            >
                                <Label value="Log₁₀(Wealth) [USD $]" angle={-90} position="insideLeft" style={{ textAnchor: 'middle', fill: '#374151', fontWeight: 600 }} />
                            </YAxis>

                            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />

                            <Scatter name="Wealth Data" data={data} fill="#4f46e5" line={{ stroke: '#4f46e5', strokeWidth: 2 }}>
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill="#4f46e5" stroke="#fff" strokeWidth={2} />
                                ))}
                            </Scatter>
                        </ScatterChart>
                    </ResponsiveContainer>
                </div>

                {/* Table/Data Summary */}
                <div className="p-6 bg-gray-50 border-t border-gray-100 overflow-x-auto">
                    <table className="min-w-full text-sm text-left">
                        <thead>
                            <tr className="text-gray-500 font-medium">
                                <th className="pb-3 pr-4">Group</th>
                                <th className="pb-3 pr-4">Threshold ($)</th>
                                <th className="pb-3 pr-4">Log₁₀(Wealth)</th>
                                <th className="pb-3 pr-4">Rank (Count)</th>
                                <th className="pb-3">Log₁₀(Rank)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {data.map((row) => (
                                <tr key={row.label} className="hover:bg-white transition-colors">
                                    <td className="py-3 pr-4 font-semibold text-gray-800">{row.label}</td>
                                    <td className="py-3 pr-4 text-gray-600">{row.formattedWealth}</td>
                                    <td className="py-3 pr-4 font-mono text-xs text-indigo-600">{row.logWealth.toFixed(4)}</td>
                                    <td className="py-3 pr-4 text-gray-600">{row.formattedCount}</td>
                                    <td className="py-3 font-mono text-xs text-indigo-600">{row.logRank.toFixed(4)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Footer with Insights and Full URLs */}
                <div className="p-6 text-sm text-gray-500 border-t border-gray-100 bg-white">
                    <p className="italic mb-6">
                        Note: The nearly linear relationship on a log-log scale is characteristic of a Power Law distribution (Pareto's Law), indicating that wealth concentration is highly skewed toward the top percentiles.
                    </p>

                    <div className="space-y-4 pt-2 border-t border-gray-50">
                        <div className="flex flex-col gap-1">
                            <span className="font-bold text-gray-700">Research Summary:</span>
                            <a
                                href="https://economics.princeton.edu/working-papers/top-wealth-in-america-new-estimates-under-heterogenous-returns/#/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-indigo-600 hover:text-indigo-800 transition-colors text-left font-medium"
                            >
                                Top Wealth in America: New Estimates Under Heterogeneous Returns
                            </a>
                            <code className="text-[10px] text-gray-400 break-all bg-gray-50 p-1 rounded border border-gray-100 mt-0.5">
                                https://economics.princeton.edu/working-papers/top-wealth-in-america-new-estimates-under-heterogenous-returns/#/
                            </code>
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="font-bold text-gray-700">Published Study (PDF):</span>
                            <a
                                href="https://link.springer.com/content/pdf/10.1007/s10797-019-09578-1.pdf"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-indigo-600 hover:text-indigo-800 transition-colors text-left font-medium"
                            >
                                Taxation and the super-rich
                            </a>
                            <code className="text-[10px] text-gray-400 break-all bg-gray-50 p-1 rounded border border-gray-100 mt-0.5">
                                https://link.springer.com/content/pdf/10.1007/s10797-019-09578-1.pdf
                            </code>
                        </div>
                    </div>

                    {/* Export Action */}
                    {!isExporting && (
                        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
                            <button
                                onClick={handleExport}
                                disabled={!libraryLoaded}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium transition-all shadow-md active:scale-95 ${libraryLoaded ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-400 cursor-not-allowed'
                                    }`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                                {libraryLoaded ? 'Download as PNG' : 'Loading library...'}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {isExporting && (
                <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl shadow-2xl flex items-center gap-4">
                        <div className="w-6 h-6 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        <p className="font-semibold text-gray-700">Generating image...</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;