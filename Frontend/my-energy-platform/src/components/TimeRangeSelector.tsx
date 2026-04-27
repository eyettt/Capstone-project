import React, { type MouseEvent, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './TimeRangeSelector.css';

// --- Helper to format history items for display ---
const formatHistoryLabel = (range: any): string => {
    // This helper function seems to be missing the timeOptions array,
    // so we'll define it here for completeness.
    const timeOptions = [
        { label: 'Last 1 Hour', value: '1h' },
        { label: 'Last 6 Hours', value: '6h' },
        { label: 'Last 12 Hours', value: '12h' },
        { label: 'Last 24 Hours', value: '24h' },
        { label: 'Last 7 Days', value: '7d' },
        { label: 'Last 30 Days', value: '30d' },
    ];
    if (typeof range === 'string') {
        const option = timeOptions.find(o => o.value === range);
        return option ? option.label : range;
    }
    if (typeof range === 'object' && range.from && range.to) {
        const fromDate = new Date(range.from).toLocaleDateString();
        const toDate = new Date(range.to).toLocaleDateString();
        return `${fromDate} - ${toDate}`;
    }
    return 'Invalid Range';
};

const timeOptions = [
    { label: 'Last 1 Hour', value: '1h' },
    { label: 'Last 6 Hours', value: '6h' },
    { label: 'Last 12 Hours', value: '12h' },
    { label: 'Last 24 Hours', value: '24h' },
    { label: 'Last 7 Days', value: '7d' },
    { label: 'Last 30 Days', value: '30d' },
];

interface TimeRangeSelectorProps {
    currentTimeRange: any;
    onTimeRangeChange: (newRange: any) => void;
    onRefresh: () => void;
    history: any[];
    isLive: boolean;
    onBackToLive?: () => void; // ✅ Make the prop optional
}

const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({
    currentTimeRange,
    onTimeRangeChange,
    onRefresh,
    history,
    isLive,
    onBackToLive, // This will be undefined on the LiveBilanPage
}) => {
    const [historyOpen, setHistoryOpen] = useState(false);
    const isCustom = typeof currentTimeRange === 'object';
    const customStartDate = isCustom ? new Date(currentTimeRange.from) : new Date();
    const customEndDate = isCustom ? new Date(currentTimeRange.to) : new Date();

    const handleClick = (e: MouseEvent<HTMLButtonElement>, value: any) => {
        onTimeRangeChange(value);
        e.currentTarget.blur();
    };

    const handleRefreshClick = (e: MouseEvent<HTMLButtonElement>) => {
        onRefresh();
        e.currentTarget.blur();
    };

    const handleHistoryToggle = (e: MouseEvent<HTMLButtonElement>) => {
        setHistoryOpen(!historyOpen);
        e.currentTarget.blur();
    }

    return (
        <div className="time-range-container">
            <div className="time-section">
                <span className="section-label">Presets</span>
                <div className="time-range-selector">
                    {timeOptions.map(option => (
                        <button
                            key={option.value}
                            className={!isCustom && currentTimeRange === option.value ? 'active' : ''}
                            onClick={(e) => handleClick(e, option.value)}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            {history && history.length > 0 && (
                <div className="time-section history-section">
                    <span className="section-label">Recent Custom Selections</span>
                    <button className="history-toggle" onClick={handleHistoryToggle}>
                        Select Recent <span>{historyOpen ? '▲' : '▼'}</span>
                    </button>
                    {historyOpen && (
                        <div className="history-dropdown">
                            {history.map((range, index) => (
                                <button key={index} onClick={(e) => { handleClick(e, range); setHistoryOpen(false); }}>
                                    {formatHistoryLabel(range)}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <div className="time-section">
                <span className="section-label">Custom Range</span>
                <div className={`custom-date-picker ${isCustom ? 'active-custom' : ''}`}>
                    <DatePicker
                        selected={customStartDate}
                        onChange={(date: Date | null) => { if (date) onTimeRangeChange({ from: date.getTime(), to: customEndDate.getTime() }) }}
                        showTimeSelect
                        dateFormat="Pp"
                    />
                    <span>to</span>
                    <DatePicker
                        selected={customEndDate}
                        onChange={(date: Date | null) => { if (date) onTimeRangeChange({ from: customStartDate.getTime(), to: date.getTime() }) }}
                        showTimeSelect
                        dateFormat="Pp"
                    />
                </div>
            </div>

            {/* ✅ UPDATED: The button is now conditionally rendered */}
            {!isLive && onBackToLive && (
                <button onClick={(e) => { onBackToLive(); e.currentTarget.blur() }} className="back-to-live-btn">
                    Back to Live
                </button>
            )}

            {isLive && (
                <button onClick={handleRefreshClick} className="refresh-btn">Refresh</button>
            )}
        </div>
    );
};

export default TimeRangeSelector;