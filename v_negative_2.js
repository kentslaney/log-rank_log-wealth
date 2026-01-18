import React, { useMemo } from 'react';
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
    // Data extracted from the image (Panel A: Baseline Thresholds)
    const rawData = [
        { label: 'Top 10%', count: 23866300, threshold: 617000 },
        { label: 'Top 1%', count: 2386600, threshold: 3520000 },
        { label: 'Top 0.1%', count: 238700, threshold: 17200000 },
        { label: 'Top 0.01%', count: 23800, threshold: 77800000 },
        { label: 'Top 0.001%', count: 2400, threshold: 362825000 },
    ];

    // Calculate Log10 values for plotting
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

    // Custom Tooltip component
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
            <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden">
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

                {/* Footer with Insights and Full URLs for screenshot viability */}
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
                </div>
            </div>
        </div>
    );
};

export default App;