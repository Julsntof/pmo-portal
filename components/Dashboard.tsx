// app/component/Dashboard.tsx

'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Stream, View, StreamHealth, DeploymentItem, MilestoneItem, MetricItem } from '@/types';
import { streamVersions, streamBlockers, homeData, deploymentData, deployedData, projectMilestones, projectMetrics, kanbanData } from '@/lib/data';


// ----------------------------------------------------------------------
// --- Left Sidebar Component ---
// ----------------------------------------------------------------------

interface SidebarProps {
  selectedStream: Stream;
  setSelectedStream: (stream: Stream) => void;
  selectedVersion: string;
  setSelectedVersion: (version: string) => void;
  activeView: View;
  onSwitchView: (view: View) => void;
  blockersByStream: Record<Stream, number>;
}

const LeftSidebar: React.FC<SidebarProps> = ({ selectedStream, setSelectedStream, selectedVersion, setSelectedVersion, activeView, onSwitchView, blockersByStream }) => {
  const availableStreams = Object.keys(streamVersions) as Exclude<Stream, ''>[];
  const availableVersions = selectedStream ? streamVersions[selectedStream as Exclude<Stream, ''>] || [] : [];
  
  // Helper function to determine blocker color based on count
  const getBlockerColor = (count: number) => {
    if (count === 0) {
      return {
        bg: 'bg-green-50',
        border: 'border-green-200',
        text: 'text-green-700',
        badge: 'bg-green-500'
      };
    } else if (count >= 1 && count <= 5) {
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        text: 'text-amber-700',
        badge: 'bg-amber-500'
      };
    } else {
      return {
        bg: 'bg-red-50',
        border: 'border-red-200',
        text: 'text-red-700',
        badge: 'bg-red-500'
      };
    }
  };

  const blockersSummary = useMemo(() => {
    if (!selectedStream) {
      // Show all streams including those with 0 blockers
      return Object.entries(blockersByStream)
        .filter(([stream]) => stream) // Filter out empty streams but keep all valid ones
        .sort(([, a], [, b]) => b - a) // Sort by count descending
        .map(([stream, count]) => {
          const colors = getBlockerColor(count);
          return (
            <div
              key={stream}
              className={`blocker-item p-2 mb-2 ${colors.bg} ${colors.border} border rounded-lg cursor-pointer hover:opacity-80 transition-all duration-200`}
              onClick={() => {
                setSelectedStream(stream as Stream);
                setSelectedVersion('');
                onSwitchView('kanban');
              }}
            >
              <div className="flex justify-between items-center">
                <span className={`font-medium ${colors.text} text-sm`}>{stream}</span>
                <span className={`${colors.badge} text-white text-xs font-bold px-2 py-1 rounded-full min-w-[24px] text-center`}>
                  {count}
                </span>
              </div>
            </div>
          );
        });
    } else {
      const streamBlockerData = streamBlockers[selectedStream as Exclude<Stream, ''>];
      
      // If a specific version is selected, show ONLY that version
      if (selectedVersion) {
        let versionCount = 0;
        
        // Try to get version-specific count first
        if (streamBlockerData && streamBlockerData.versions) {
          versionCount = streamBlockerData.versions[selectedVersion] || 0;
        } else {
          // Fallback to stream-level count if no version data exists
          versionCount = blockersByStream[selectedStream] || 0;
        }
        
        const colors = getBlockerColor(versionCount);
        
        return (
          <div
            className={`blocker-item p-2 mb-2 ${colors.bg} ${colors.border} border rounded-lg cursor-pointer hover:opacity-80 transition-all duration-200 ring-2 ring-opacity-50`}>
            <div className="flex justify-between items-center">
              <span className={`font-medium ${colors.text} text-sm truncate mr-2 font-bold`}>
                {selectedVersion}
               </span>
              <span className={`${colors.badge} text-white text-xs font-bold px-2 py-1 rounded-full min-w-[24px] text-center flex-shrink-0`}>
                {versionCount}
              </span>
            </div>
          </div>
        );
      } else {
        // No version selected - show all versions for the stream
        
        // If we have version-specific data, use it
        if (streamBlockerData && streamBlockerData.versions) {
          return Object.entries(streamBlockerData.versions)
            .sort(([, a], [, b]) => b - a)
            .map(([version, count]) => {
              const colors = getBlockerColor(count);
              return (
                <div
                  key={version}
                  className={`blocker-item p-2 mb-2 ${colors.bg} ${colors.border} border rounded-lg cursor-pointer hover:opacity-80 transition-all duration-200`}
                  onClick={() => {
                    setSelectedVersion(version);
                    onSwitchView('kanban');
                  }}
                >
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${colors.text} text-sm truncate mr-2`}>{version}</span>
                    <span className={`${colors.badge} text-white text-xs font-bold px-2 py-1 rounded-full min-w-[24px] text-center flex-shrink-0`}>
                      {count}
                    </span>
                  </div>
                </div>
              );
            });
        } else {
          // If no version-specific data exists, show a message
          const streamBlockerCount = blockersByStream[selectedStream] || 0;
          if (streamBlockerCount > 0) {
            const colors = getBlockerColor(streamBlockerCount);
            return (
              <div className="text-center text-gray-500 text-sm py-2">
                <div className={`blocker-item p-2 mb-2 ${colors.bg} ${colors.border} border rounded-lg`}>
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${colors.text} text-sm`}>Stream Total</span>
                    <span className={`${colors.badge} text-white text-xs font-bold px-2 py-1 rounded-full min-w-[24px] text-center`}>
                      {streamBlockerCount}
                    </span>
                  </div>
                </div>
                <p>No version-specific data available</p>
              </div>
            );
          } else {
            return (
              <div className="text-center text-gray-500 text-sm py-4">
                No blockers found for {selectedStream}
              </div>
            );
          }
        }
      }
    }
  }, [selectedStream, selectedVersion, blockersByStream, setSelectedVersion, onSwitchView, setSelectedStream]);


  const handleStreamChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setSelectedStream(e.target.value as Stream);
      setSelectedVersion('');
  };

  return (
      <div id="left-sidebar" className="card card-scrollable bg-white rounded-xl shadow-md p-6 transition-transform duration-300 hover:-translate-y-1 flex flex-col gap-4">
          <div className="summary-section flex-shrink-0 border-b border-gray-200 pb-4">
              <h3 className="text-lg font-semibold mb-4">Stream Summary</h3>
              <div className="dropdown-container mb-4">
                  <label htmlFor="stream-dropdown" className="block mb-2 font-medium text-gray-700 text-sm">Select Stream:</label>
                  <select
                      id="stream-dropdown"
                      className="dropdown w-full p-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      value={selectedStream}
                      onChange={handleStreamChange}
                  >
                      <option value="">-- Select a Stream --</option>
                      {availableStreams.map((stream) => (
                          <option key={stream} value={stream}>{stream}</option>
                      ))}
                  </select>
              </div>
              
              {availableVersions.length > 0 && (
                  <div className="dropdown-container">
                      <label htmlFor="versions-dropdown" className="block mb-2 font-medium text-gray-700 text-sm">Select Build Version:</label>
                      <select
                          id="versions-dropdown"
                          className="dropdown w-full p-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          value={selectedVersion}
                          onChange={(e) => setSelectedVersion(e.target.value)}
                      >
                          <option value="">-- Select a Build Version --</option>
                          {availableVersions.map((version) => (
                              <option key={version} value={version}>{version}</option>
                          ))}
                      </select>
                  </div>
              )}
          </div>
          
          {/* Only show Blockers Summary in Kanban view */}
          {activeView === 'kanban' && (
              <div className="summary-section flex-grow flex flex-col min-h-0">
                  <h3 className="text-lg font-semibold mb-4">Blockers Summary</h3>
                  <p className="text-xs text-gray-500 mb-2 text-center">
                          {selectedStream ? 'Click on any project to view details' : 'Click on any stream to select it'}
                  </p>
                  <div id="blockers-list" className="blockers-list flex-grow overflow-y-auto -mr-2 pr-2">
                      {blockersSummary}
                  </div>    
                                
              </div>
          )}
      </div>
  );
};

// Component to handle the "No Data Available" check
const DashboardContent: React.FC<{ selectedVersion: string, metrics: MetricItem[], dataAvailable: boolean }> = ({ selectedVersion, metrics, dataAvailable }) => {
    
  // CONDITION 2: No data available for the selected version
  if (!dataAvailable) {
    return (
      <div className="flex flex-col justify-center items-center h-full min-h-[500px] bg-white rounded-xl shadow-2xl p-10 m-8">
        <LucideAlertTriangle className="w-16 h-16 text-red-500 mb-4" strokeWidth={1.5} />
        <h2 className="text-3xl font-bold text-red-600 mb-2">No Data Available</h2>
        <p className="text-xl text-gray-700 font-medium text-center">
          The SCRUM report for **{selectedVersion}** is currently empty or not configured.
        </p>
        <p className="text-sm text-gray-500 mt-4">
          Please check the data source or try selecting a different Build Version.
        </p>
      </div>
    );
  }
  
  // Renders the Actual Report Content (This is where your existing report JSX goes)
  return (
      <div className="p-8 space-y-8">
          <h1 className="text-3xl font-extrabold text-gray-900 border-b pb-4">
              SCRUM Report - Version: {selectedVersion}
          </h1>
      </div>
  );
};
// ----------------------------------------------------------------------
// --- View Navigation Component ---
// ----------------------------------------------------------------------

interface NavProps {
  activeView: View;
  onSwitchView: (view: View) => void;
}

const ViewNavigation: React.FC<NavProps> = ({ activeView, onSwitchView }) => {
  const navItems: { view: View; icon: string; label: string }[] = [
      { view: 'home', icon: 'fas fa-home', label: 'Home' },
      { view: 'kanban', icon: 'fas fa-columns', label: 'Kanban' },
      { view: 'scrum', icon: 'fas fa-chart-line', label: 'Scrum Report' },
      { view: 'history', icon: 'fas fa-history', label: 'History' },
  ];

  return (
    <div className="view-navigation">
      <div className="nav-items flex gap-2 justify-center">
        {navItems.map((item) => (
          <div
            key={item.view}
            className={`nav-icon flex flex-col items-center py-2 px-3 rounded-lg cursor-pointer transition-all duration-200 text-gray-500 border border-gray-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-500 min-w-[70px] ${
              activeView === item.view ? 'bg-blue-50 text-blue-600 border-blue-500' : ''
            }`}
            onClick={() => onSwitchView(item.view)}
          >
            <i className={`${item.icon} text-sm mb-1`}></i>
            <span className="text-xs whitespace-nowrap">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// --- Main Views (Center Column) ---
// ----------------------------------------------------------------------

interface ViewProps {
  selectedStream: Stream;
  selectedVersion: string;
}

const HomeView: React.FC = () => {
  const { buildsPerStream, streamHealthStatus, deliveryStatus, blockersByStream } = homeData;

  const maxBlockers = Math.max(...Object.values(blockersByStream));
  const maxTotalBuilds = Math.max(...Object.values(buildsPerStream).map(data => data.withCAIF + data.withoutCAIF));
  const maxTotalTasks = Math.max(...Object.values(streamHealthStatus).map(health => health.todo + health.inProgress + health.done));
  const maxTotalDeliveries = Math.max(...Object.values(deliveryStatus).map(status => status.onTime + status.delayed));

  const ChartBar: React.FC<{ 
    stream: string; 
    segments: { color: string; value: number; label: string }[]; 
    total: number;
    maxTotal: number;
  }> = ({ stream, segments, total, maxTotal }) => {
    const heightPercentage = (total / maxTotal) * 100;
    
    return (
      <div className="flex flex-col items-center flex-1 group relative">
        <div className="flex flex-col-reverse w-full bg-gray-100 rounded-t relative" style={{ height: '80px' }}>
          {segments.map((segment, index) => (
            <div 
              key={index}
              className={`${segment.color} rounded-t transition-all duration-500 hover:opacity-90 cursor-help`}
              style={{ 
                height: `${(segment.value / total) * heightPercentage}%` 
              }}
            ></div>
          ))}
        </div>
        <div className="text-xs text-gray-600 mt-2 font-medium">{stream}</div>
        
        <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap z-10 shadow-lg">
          <div className="text-center font-semibold mb-1">{stream}</div>
          {segments.map((segment, index) => (
            <div key={index} className="flex items-center gap-1">
              <div className={`w-2 h-2 ${segment.color.replace('bg-', 'bg-')} rounded-sm`}></div>
              <span>{segment.label}: {segment.value}</span>
            </div>
          ))}
          <div className="font-semibold mt-1 border-t border-gray-600 pt-1">Total: {total}</div>
        </div>
      </div>
    );
  };

  return (
    <div id="home-view" className="view-content active-view">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 sticky top-0 bg-white py-3 z-10 border-b border-gray-200 -mt-6 -mx-6 px-6 shadow-sm">
        Project Dashboard Overview
      </h2>
      <div className="home-grid grid grid-cols-2 gap-4">
        {/* Builds per Stream */}
        <div className="home-chart-card bg-white p-4 rounded-lg shadow-sm border border-gray-200 min-h-[200px] flex flex-col">
          <h3 className="mb-3 text-sm font-semibold text-gray-800 pb-2 border-b border-gray-200 flex-shrink-0 uppercase tracking-wide">Builds per Stream (CAIF Status)</h3>
          <div className="flex-grow overflow-y-auto">
            <div className="flex items-end justify-between h-32 gap-1 px-2">
              {Object.entries(buildsPerStream).map(([stream, buildData]) => (
                stream && (
                  <ChartBar
                    key={stream}
                    stream={stream}
                    segments={[
                      { color: 'bg-green-500', value: buildData.withCAIF, label: 'With CAIF' },
                      { color: 'bg-red-500', value: buildData.withoutCAIF, label: 'Without CAIF' }
                    ]}
                    total={buildData.withCAIF + buildData.withoutCAIF}
                    maxTotal={maxTotalBuilds}
                  />
                )
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-3 mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-sm"></div>
              <span className="text-xs text-gray-600">With CAIF</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-500 rounded-sm"></div>
              <span className="text-xs text-gray-600">Without CAIF</span>
            </div>
          </div>
        </div>

        {/* Stream Health Status */}
        <div className="home-chart-card bg-white p-4 rounded-lg shadow-sm border border-gray-200 min-h-[200px] flex flex-col">
          <h3 className="mb-3 text-sm font-semibold text-gray-800 pb-2 border-b border-gray-200 flex-shrink-0 uppercase tracking-wide">Stream Health Status</h3>
          <div className="flex-grow overflow-y-auto">
            <div className="flex items-end justify-between h-32 gap-1 px-2">
              {Object.entries(streamHealthStatus).map(([stream, health]) => (
                stream && (
                  <ChartBar
                    key={stream}
                    stream={stream}
                    segments={[
                      { color: 'bg-green-500', value: health.done, label: 'Done' },
                      { color: 'bg-blue-500', value: health.inProgress, label: 'In Progress' },
                      { color: 'bg-yellow-500', value: health.todo, label: 'To Do' }
                    ]}
                    total={health.todo + health.inProgress + health.done}
                    maxTotal={maxTotalTasks}
                  />
                )
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-2 mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-sm"></div>
              <span className="text-xs text-gray-600">To Do</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-blue-500 rounded-sm"></div>
              <span className="text-xs text-gray-600">In Progress</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-sm"></div>
              <span className="text-xs text-gray-600">Done</span>
            </div>
          </div>
        </div>
        
        {/* Delivery Status */}
        <div className="home-chart-card bg-white p-4 rounded-lg shadow-sm border border-gray-200 min-h-[200px] flex flex-col">
          <h3 className="mb-3 text-sm font-semibold text-gray-800 pb-2 border-b border-gray-200 flex-shrink-0 uppercase tracking-wide">Delivery Status by Stream</h3>
          <div className="flex-grow overflow-y-auto">
            <div className="flex items-end justify-between h-32 gap-1 px-2">
              {Object.entries(deliveryStatus).map(([stream, status]) => (
                stream && (
                  <ChartBar
                    key={stream}
                    stream={stream}
                    segments={[
                      { color: 'bg-green-500', value: status.onTime, label: 'On Time' },
                      { color: 'bg-red-500', value: status.delayed, label: 'Delayed' }
                    ]}
                    total={status.onTime + status.delayed}
                    maxTotal={maxTotalDeliveries}
                  />
                )
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-2 mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-sm"></div>
              <span className="text-xs text-gray-600">On Time</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-500 rounded-sm"></div>
              <span className="text-xs text-gray-600">Delayed</span>
            </div>
          </div>
        </div>

        {/* Blockers Summary */}
        <div className="home-chart-card bg-white p-4 rounded-lg shadow-sm border border-gray-200 min-h-[200px] flex flex-col">
          <h3 className="mb-3 text-sm font-semibold text-gray-800 pb-2 border-b border-gray-200 flex-shrink-0 uppercase tracking-wide">Active Blockers</h3>
          <div className="flex-grow overflow-y-auto">
            <div className="space-y-2">
              {Object.entries(blockersByStream).map(([stream, blockers]) => (
                stream && blockers > 0 && (
                  <div key={stream} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-gray-700 w-16">{stream}</span>
                      <div className="flex-1 mx-2">
                        <div className="w-full bg-gray-200 rounded-full h-4">
                          <div 
                            className="bg-red-500 h-4 rounded-full transition-all duration-500"
                            style={{ width: `${(blockers / maxBlockers) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <span className="font-bold text-red-600 w-8 text-right">{blockers}</span>
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-3 mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <div className="w-3 h-2 bg-red-500 rounded-sm"></div>
              <span className="text-xs text-gray-600">Active Blockers</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const KanbanView: React.FC<ViewProps> = ({ selectedVersion }) => {
  const [selectedTask, setSelectedTask] = useState<KanbanTask | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<ProjectIssue | null>(null);
  const [showIssuePopup, setShowIssuePopup] = useState(false);
  const [shouldHighlightIssues, setShouldHighlightIssues] = useState(false);
  const [selectedDepartmentIssues, setSelectedDepartmentIssues] = useState<{
    department: string;
    issues: ProjectIssue[];
    type: 'blockers' | 'risks' | 'mitigation' | 'helpNeeded';
  } | null>(null);
  const [selectedTeamKanban, setSelectedTeamKanban] = useState<{
    team: string;
    data: KanbanTeamData;
  } | null>(null);
  
  const issuesSectionRef = useRef<HTMLDivElement>(null);
  const currentKanbanData = selectedVersion ? kanbanData[selectedVersion] : null;

  // Auto-scroll to project issues when version is selected
  useEffect(() => {
    if (selectedVersion && currentKanbanData) {
      const scrollTimer = setTimeout(() => {
        if (issuesSectionRef.current) {
          issuesSectionRef.current.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start'
          });
          
          setShouldHighlightIssues(true);
          
          setTimeout(() => {
            setShouldHighlightIssues(false);
          }, 3000);
        }
      }, 100);

      return () => clearTimeout(scrollTimer);
    }
  }, [selectedVersion, currentKanbanData]);

  const handleTaskClick = (task: KanbanTask) => {
    setSelectedTask(task);
    setShowPopup(true);
  };

  const handleIssueClick = (issue: ProjectIssue) => {
    setSelectedIssue(issue);
    setShowIssuePopup(true);
  };

  const handleDepartmentIssuesClick = (
    department: string, 
    issues: ProjectIssue[], 
    type: 'blockers' | 'risks' | 'mitigation' | 'helpNeeded'
  ) => {
    setSelectedDepartmentIssues({ department, issues, type });
  };

  const handleTeamKanbanClick = (team: string, teamData: KanbanTeamData) => {
    setSelectedTeamKanban({ team, data: teamData });
  };

  const closePopup = () => {
    setShowPopup(false);
    setSelectedTask(null);
  };

  const renderTeamColumn = (tasks: KanbanTask[], status: 'todo' | 'inProgress' | 'done') => {
    const statusColors = {
      todo: 'border-l-yellow-400',
      inProgress: 'border-l-blue-400', 
      done: 'border-l-green-400'
    };

    return (
      <div className="space-y-1">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`p-2 bg-white border-l-4 ${statusColors[status]} border border-gray-200 rounded cursor-pointer hover:shadow-sm transition-all text-xs`}
            onClick={() => handleTaskClick(task)}
          >
            <div className="font-medium text-gray-800">{task.title}</div>
            <div className="text-gray-500 text-[10px] mt-0.5">{task.dates}</div>
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="p-2 text-gray-400 text-xs text-center italic">No tasks</div>
        )}
      </div>
    );
  };

  const renderKanbanContent = () => {
    if (!selectedVersion) {
      return (
        <tr>
          <td colSpan={4} className="p-6 text-center text-gray-500">
            <div className="flex flex-col items-center justify-center">
              <i className="fas fa-arrow-up text-xl text-blue-400 mb-2"></i>
              <p className="text-sm font-medium mb-1">Select a Build Version</p>
              <p className="text-xs">Please select a Build Version from the left panel to view the Kanban board.</p>
            </div>
          </td>
        </tr>
      );
    }

    if (!currentKanbanData) {
      return (
        <tr>
          <td colSpan={4} className="p-6 text-center text-gray-500">
            <div className="flex flex-col items-center justify-center">
              <i className="fas fa-exclamation-triangle text-xl text-yellow-400 mb-2"></i>
              <p className="text-sm font-medium mb-1">No Data Available</p>
              <p className="text-xs">No Kanban data found for {selectedVersion}.</p>
            </div>
          </td>
        </tr>
      );
    }

    return Object.entries(currentKanbanData.teams).map(([team, teamData]) => (
      <tr 
        key={team} 
        className="hover:bg-gray-50 cursor-pointer transition-colors"
        onClick={() => handleTeamKanbanClick(team, teamData)}
      >
        <td className="p-3 border border-gray-200 font-medium text-gray-700 align-middle text-sm">
          {team}
        </td>
        <td className="p-3 border border-gray-200 align-middle text-center">
          <span className="inline-flex items-center justify-center px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-semibold rounded min-w-[40px]">
            {teamData.todo.length}
          </span>
        </td>
        <td className="p-3 border border-gray-200 align-middle text-center">
          <span className="inline-flex items-center justify-center px-3 py-1 bg-blue-100 text-blue-800 text-sm font-semibold rounded min-w-[40px]">
            {teamData.inProgress.length}
          </span>
        </td>
        <td className="p-3 border border-gray-200 align-middle text-center">
          <span className="inline-flex items-center justify-center px-3 py-1 bg-green-100 text-green-800 text-sm font-semibold rounded min-w-[40px]">
            {teamData.done.length}
          </span>
        </td>
      </tr>
    ));
  };

  const renderIssueContent = () => {
    if (!selectedVersion) {
      return <tr><td colSpan={5} className="text-center p-6 text-gray-500 text-sm">Select a Build Version to view project issues</td></tr>;
    }
    
    if (!currentKanbanData) {
      return <tr><td colSpan={5} className="text-center p-6 text-gray-500 text-sm">No issue data found for {selectedVersion}</td></tr>;
    }
  
    // Group issues by department
    const departmentIssues: Record<string, ProjectIssue[]> = {};
    currentKanbanData.issues.forEach((issue) => {
      if (!departmentIssues[issue.department]) {
        departmentIssues[issue.department] = [];
      }
      departmentIssues[issue.department].push(issue);
    });
  
    return Object.entries(departmentIssues).map(([department, issues]) => {
      const blockersCount = issues.length;
      const risksCount = issues.length;
      const mitigationCount = issues.length;
      const helpNeededCount = issues.filter(issue => issue.helpNeeded && issue.helpNeeded !== 'None' && issue.helpNeeded !== '').length;
  
      return (
        <tr 
          key={department} 
          className="hover:bg-gray-50 cursor-pointer transition-colors"
          onClick={() => setSelectedDepartmentIssues({ department, issues, type: 'all' })}
        >
          <td className="p-2 border-b border-gray-200 font-medium text-sm">{department}</td>
          <td className="p-2 border-b border-gray-200 text-center">
            <span className="inline-flex items-center justify-center px-2 py-1 bg-red-100 text-red-800 text-xs rounded min-w-[40px]">
              {blockersCount}
            </span>
          </td>
          <td className="p-2 border-b border-gray-200 text-center">
            <span className="inline-flex items-center justify-center px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded min-w-[40px]">
              {risksCount}
            </span>
          </td>
          <td className="p-2 border-b border-gray-200 text-center">
            <span className="inline-flex items-center justify-center px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded min-w-[40px]">
              {mitigationCount}
            </span>
          </td>
          <td className="p-2 border-b border-gray-200 text-center">
            <span className="inline-flex items-center justify-center px-2 py-1 bg-green-100 text-green-800 text-xs rounded min-w-[40px]">
              {helpNeededCount}
            </span>
          </td>
        </tr>
      );
    });
  };

  return (
    <div id="kanban-view" className="view-content">
      <h2 className="text-xl font-bold text-gray-800 sticky top-0 bg-white py-3 z-10 border-b border-gray-200 -mt-6 -mx-6 px-6 shadow-sm">
        {selectedVersion || 'Select a Project'}
      </h2>
      <div className="kanban-header font-bold mb-3 text-lg text-blue-600 py-1 border-b border-blue-600 mt-1">
        Weekly Systems Assignment KANBAN Board
      </div>
      
      <div className="overflow-x-auto">
        <table className="kanban-table w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="p-3 text-left border border-gray-200 bg-gray-50 font-semibold text-gray-500 text-sm">Team</th>
              <th className="p-3 text-center border border-gray-200 bg-yellow-50 font-semibold text-yellow-700 text-sm">To Do</th>
              <th className="p-3 text-center border border-gray-200 bg-blue-50 font-semibold text-blue-700 text-sm">In Progress</th>
              <th className="p-3 text-center border border-gray-200 bg-green-50 font-semibold text-green-700 text-sm">Done</th>
            </tr>
          </thead>
          <tbody>{renderKanbanContent()}</tbody>
        </table>
      </div>
      
      {/* Project Issues Section with auto-scroll */}
      <div 
        ref={issuesSectionRef}
        className={`mt-8 transition-all duration-500 ${
          shouldHighlightIssues 
            ? 'border-3 border-red-500 rounded-xl p-4 bg-red-50 shadow-lg' 
            : ''
        }`}
      >
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <i className="fas fa-exclamation-circle text-red-500"></i>
          Project Issues
        </h3>
        <div className="overflow-x-auto">
          <table className="issues-table mt-2 w-full border-collapse text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left border-b border-gray-200 font-semibold text-gray-500 text-xs bg-gray-50">Department</th>
                <th className="p-2 text-center border-b border-gray-200 font-semibold text-gray-500 text-xs bg-gray-50">Blockers</th>
                <th className="p-2 text-center border-b border-gray-200 font-semibold text-gray-500 text-xs bg-gray-50">Risks</th>
                <th className="p-2 text-center border-b border-gray-200 font-semibold text-gray-500 text-xs bg-gray-50">Mitigation</th>
                <th className="p-2 text-center border-b border-gray-200 font-semibold text-gray-500 text-xs bg-gray-50">Help Needed</th>
              </tr>
            </thead>
            <tbody>{renderIssueContent()}</tbody>
          </table>
        </div>
      </div>

      {/* Task Detail Popup */}
      {showPopup && selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto z-[60] p-4 flex items-center" onClick={closePopup}>
          <div className="mx-auto relative bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-4">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{selectedTask.title}</h3>
                  <div className="flex items-center gap-4 mt-1">
                    <div className="flex items-center gap-1">
                      <i className="fas fa-users text-gray-500 text-sm"></i>
                      <span className="text-sm font-medium text-gray-700">Team: {selectedTask.team}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <i className="fas fa-tasks text-gray-500 text-sm"></i>
                      <span className={`text-sm font-medium ${
                        selectedTask.status === 'todo' ? 'text-yellow-600' :
                        selectedTask.status === 'inProgress' ? 'text-blue-600' :
                        'text-green-600'
                      }`}>
                        Status: {
                          selectedTask.status === 'todo' ? 'To Do' :
                          selectedTask.status === 'inProgress' ? 'In Progress' :
                          'Done'
                        }
                      </span>
                    </div>
                  </div>
                </div>
                <button onClick={closePopup} className="text-gray-500 hover:text-gray-700 text-xl">×</button>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <h4 className="font-semibold text-gray-700 text-sm mb-1">Start Date</h4>
                  <p className="text-gray-600 text-sm">{selectedTask.startDate}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700 text-sm mb-1">End Date</h4>
                  <p className="text-gray-600 text-sm">{selectedTask.endDate}</p>
                </div>
              </div>

              <div className="mb-3">
                <h4 className="font-semibold text-gray-700 text-sm mb-1">Description</h4>
                <p className="text-gray-600 text-sm">{selectedTask.description}</p>
              </div>

              <div className="flex justify-end">
                <button onClick={closePopup} className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Team Kanban Detail Popup */}
      {selectedTeamKanban && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedTeamKanban(null)}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Team Kanban - {selectedTeamKanban.team}</h3>
                  <p className="text-sm text-gray-600 mt-1">Build Version: {selectedVersion}</p>
                </div>
                <button 
                  onClick={() => setSelectedTeamKanban(null)} 
                  className="text-gray-500 hover:text-gray-700 text-2xl transition-colors"
                >
                  ×
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="p-3 text-left border-b border-gray-200 font-semibold text-gray-700 w-1/3">To Do ({selectedTeamKanban.data.todo.length})</th>
                      <th className="p-3 text-left border-b border-gray-200 font-semibold text-gray-700 w-1/3">In Progress ({selectedTeamKanban.data.inProgress.length})</th>
                      <th className="p-3 text-left border-b border-gray-200 font-semibold text-gray-700 w-1/3">Done ({selectedTeamKanban.data.done.length})</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-3 border-b border-gray-200 align-top">
                        <div className="space-y-2">
                          {selectedTeamKanban.data.todo.map((task) => (
                            <div
                              key={task.id}
                              className="p-3 bg-white border-l-4 border-yellow-400 border border-gray-200 rounded cursor-pointer hover:shadow-sm transition-all"
                              onClick={() => handleTaskClick(task)}
                            >
                              <div className="font-medium text-gray-800 text-sm">{task.title}</div>
                              <div className="text-gray-500 text-xs mt-1">{task.dates}</div>
                            </div>
                          ))}
                          {selectedTeamKanban.data.todo.length === 0 && (
                            <div className="p-3 text-gray-400 text-sm text-center italic bg-gray-50 rounded border border-gray-200">
                              No tasks
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-3 border-b border-gray-200 align-top">
                        <div className="space-y-2">
                          {selectedTeamKanban.data.inProgress.map((task) => (
                            <div
                              key={task.id}
                              className="p-3 bg-white border-l-4 border-blue-400 border border-gray-200 rounded cursor-pointer hover:shadow-sm transition-all"
                              onClick={() => handleTaskClick(task)}
                            >
                              <div className="font-medium text-gray-800 text-sm">{task.title}</div>
                              <div className="text-gray-500 text-xs mt-1">{task.dates}</div>
                            </div>
                          ))}
                          {selectedTeamKanban.data.inProgress.length === 0 && (
                            <div className="p-3 text-gray-400 text-sm text-center italic bg-gray-50 rounded border border-gray-200">
                              No tasks
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-3 border-b border-gray-200 align-top">
                        <div className="space-y-2">
                          {selectedTeamKanban.data.done.map((task) => (
                            <div
                              key={task.id}
                              className="p-3 bg-white border-l-4 border-green-400 border border-gray-200 rounded cursor-pointer hover:shadow-sm transition-all"
                              onClick={() => handleTaskClick(task)}
                            >
                              <div className="font-medium text-gray-800 text-sm">{task.title}</div>
                              <div className="text-gray-500 text-xs mt-1">{task.dates}</div>
                            </div>
                          ))}
                          {selectedTeamKanban.data.done.length === 0 && (
                            <div className="p-3 text-gray-400 text-sm text-center italic bg-gray-50 rounded border border-gray-200">
                              No tasks
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
                <button 
                  onClick={() => setSelectedTeamKanban(null)} 
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Department Issues Popup - Table Format - Full Width */}
      {selectedDepartmentIssues && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedDepartmentIssues(null)}>
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Project Issues</h3>
                  <p className="text-sm text-gray-600 mt-1">Department: {selectedDepartmentIssues.department}</p>
                </div>
                <button 
                  onClick={() => setSelectedDepartmentIssues(null)} 
                  className="text-gray-500 hover:text-gray-700 text-2xl transition-colors"
                >
                  ×
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="p-3 text-left border-b border-gray-200 font-semibold text-gray-700">#</th>
                      <th className="p-3 text-left border-b border-gray-200 font-semibold text-gray-700">Blocker</th>
                      <th className="p-3 text-left border-b border-gray-200 font-semibold text-gray-700">Risk</th>
                      <th className="p-3 text-left border-b border-gray-200 font-semibold text-gray-700">Mitigation</th>
                      <th className="p-3 text-left border-b border-gray-200 font-semibold text-gray-700">Help Needed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDepartmentIssues.issues.map((issue, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="p-3 border-b border-gray-200 text-gray-600 font-medium">
                          {index + 1}
                        </td>
                        <td className="p-3 border-b border-gray-200">
                          <span className="inline-flex items-center px-2 py-1 bg-red-100  text-xs rounded border border-red-200">
                            {issue.blockers}
                          </span>
                        </td>
                        <td className="p-3 border-b border-gray-200">
                          <span className="inline-flex items-center px-2 py-1 bg-yellow-100  text-xs rounded border border-yellow-200">
                            {issue.risks}
                          </span>
                        </td>
                        <td className="p-3 border-b border-gray-200">
                        <span className="inline-flex items-center px-2 py-1 bg-green-100 text-xs rounded border border-green-200">
                            {issue.mitigation}
                          </span>
                        </td>
                        <td className="p-3 border-b border-gray-200">
                          <div className="max-w-xs">
                            {issue.helpNeeded && issue.helpNeeded !== 'None' ? (
                              <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-xs rounded border border-blue-200">
                                {issue.helpNeeded}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-xs">None</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
                <button 
                  onClick={() => setSelectedDepartmentIssues(null)} 
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ScrumView: React.FC<ViewProps> = ({ selectedVersion }) => {
  const data = selectedVersion ? {
      version: selectedVersion,
      dates: "01/09/2025 - 15/09/2025",
      sprint: "Sprint 47",
      status: "In Progress",
      progress: "60%",
      daysRemaining: "5",
      todo: "12",
      inprogress: "25",
      done: "38",
      blockers: "4",
      behind: "2",
      resolvedBlockers: "1",
      todoInprogress: "7",
      inprogressDone: "5",
      slippageRate: "8%",
  } : null;

  // Agile metrics data
  const agileMetrics = {
    velocity: "42",
    score: "85%",
    burndownData: [
      { day: "D1", ideal: 75, actual: 75 },
      { day: "D2", ideal: 60, actual: 65 },
      { day: "D3", ideal: 45, actual: 55 },
      { day: "D4", ideal: 30, actual: 45 },
      { day: "D5", ideal: 15, actual: 35 },
      { day: "D6", ideal: 0, actual: 25 },
      { day: "D7", ideal: 0, actual: 15 },
    ]
  };

  if (!selectedVersion || !data) {
    return (
        <div id="scrum-view" className="view-content">
            <h2 className="text-xl font-bold text-gray-800 sticky top-0 bg-white py-3 z-10 border-b border-gray-200 -mt-6 -mx-6 px-6 shadow-sm">
                Select a Project
            </h2>
             <div className="text-center p-10 text-gray-500">
                <i className="fas fa-chart-line text-3xl text-purple-500 mb-3"></i>
                <p className="text-base font-medium mb-1">No Project Selected</p>
                <p className="text-xs">Please select a Stream and Build Version to view the Scrum Report.</p>
            </div>
        </div>
    );
  }

  // Compact Snapshot Item
  const SnapshotItem: React.FC<{ label: string; value: string; id: string }> = ({ label, value, id }) => (
    <div className="snapshot-item p-1.5 bg-gray-50 rounded text-center border border-gray-200">
      <div className="snapshot-label text-[10px] text-gray-500 mb-0.5 font-medium">{label}</div>
      <div className="snapshot-value text-sm font-bold" id={id}>{value}</div>
    </div>
  );

  // Compact Status Item
  const StatusItem: React.FC<{ label: string; value: string; id: string; color: string }> = ({ label, value, id, color }) => (
    <div className="status-item p-1.5 bg-white rounded text-center border border-gray-200 relative">
      <div className={`absolute top-0 left-0 right-0 h-0.5 bg-${color}-500`}></div>
      <div className="status-label text-[10px] text-gray-500 mb-0.5 uppercase mt-0.5">{label}</div>
      <div className={`status-value text-base font-bold text-${color}-600`} id={id}>{value}</div>
    </div>
  );

  // Compact Metric Item
  const MetricItemComponent: React.FC<MetricItem> = ({ label, value }) => (
    <div className="metric-item p-2 bg-white rounded shadow-xs text-center border-t-2 border-purple-400">
        <div className="metric-label text-[10px] text-gray-500 mb-0.5 font-medium">{label}</div>
        <div className="metric-value text-lg font-bold text-gray-800">{value}</div>
    </div>
  );

  // Compact Burndown Chart Component
  const BurndownChart: React.FC = () => {
    const maxPoints = Math.max(...agileMetrics.burndownData.map(d => Math.max(d.ideal, d.actual)));
    
    return (
      <div className="burndown-chart bg-white p-3 rounded-lg border border-gray-200">
        <div className="chart-header flex justify-between items-center mb-2">
          <h4 className="font-semibold text-gray-700 text-xs">Burndown Chart</h4>
          <div className="flex gap-2 text-[10px]">
            <div className="flex items-center gap-1">
              <div className="w-2 h-0.5 bg-blue-500"></div>
              <span className="text-gray-600">Ideal</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-0.5 bg-green-500"></div>
              <span className="text-gray-600">Actual</span>
            </div>
          </div>
        </div>
        
        <div className="chart-container relative h-20">
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 bottom-0 w-6 flex flex-col justify-between text-[10px] text-gray-500">
            <span>{maxPoints}</span>
            <span>{Math.floor(maxPoints/2)}</span>
            <span>0</span>
          </div>
          
          {/* Chart area */}
          <div className="ml-6 h-full relative">
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between">
              {[0, 0.5, 1].map((pos) => (
                <div key={pos} className="border-t border-gray-100"></div>
              ))}
            </div>
            
            {/* Data lines */}
            <svg className="absolute inset-0 w-full h-full">
              {/* Ideal line */}
              <polyline
                fill="none"
                stroke="#3b82f6"
                strokeWidth="1.5"
                strokeDasharray="3,2"
                points={agileMetrics.burndownData.map((d, i) => 
                  `${(i / (agileMetrics.burndownData.length - 1)) * 100},${100 - (d.ideal / maxPoints) * 100}`
                ).join(' ')}
              />
              
              {/* Actual line */}
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="1.5"
                points={agileMetrics.burndownData.map((d, i) => 
                  `${(i / (agileMetrics.burndownData.length - 1)) * 100},${100 - (d.actual / maxPoints) * 100}`
                ).join(' ')}
              />
              
              {/* Data points */}
              {agileMetrics.burndownData.map((d, i) => (
                <g key={i}>
                  <circle
                    cx={`${(i / (agileMetrics.burndownData.length - 1)) * 100}`}
                    cy={`${100 - (d.actual / maxPoints) * 100}`}
                    r="2"
                    fill="#10b981"
                  />
                </g>
              ))}
            </svg>
            
            {/* X-axis labels */}
            <div className="absolute -bottom-4 left-0 right-0 flex justify-between text-[10px] text-gray-500">
              {agileMetrics.burndownData.map((d, i) => (
                <span key={i}>{d.day}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="scrum-view" className="view-content">
      <h2 id="scrum-project-title" className="text-xl font-bold text-gray-800 sticky top-0 bg-white py-3 z-10 border-b border-gray-200 -mt-6 -mx-6 px-6 shadow-sm">
        {data.version}
      </h2>
      
      {/* Compact Project Info */}
      <div className="scrum-project-info mt-1 flex gap-3 mb-3 p-2 rounded-lg text-white shadow-sm bg-gradient-to-r from-purple-500 to-indigo-600 text-[11px]">
        <div className="info-item flex flex-col flex-1">
          <label className="text-[10px] text-purple-200 mb-0.5 uppercase">Version:</label>
          <span id="scrum-version" className="font-semibold text-xs">{data.version}</span>
        </div>
        <div className="info-item flex flex-col flex-1">
          <label className="text-[10px] text-purple-200 mb-0.5 uppercase">Dates:</label>
          <span id="scrum-dates" className="font-semibold text-xs">{data.dates}</span>
        </div>
        <div className="info-item flex flex-col flex-1">
          <label className="text-[10px] text-purple-200 mb-0.5 uppercase">Sprint:</label>
          <span id="scrum-sprint" className="font-semibold text-xs">{data.sprint}</span>
        </div>
      </div>
      
      {/* Combined Sections Grid */}
      <div className="scrum-grid grid grid-cols-2 gap-3">
        
        {/* Left Column */}
        <div className="left-column space-y-3">
          {/* Sprint Snapshot */}
          <div className="sprint-snapshot p-2 bg-white rounded-lg shadow-xs border-l-2 border-purple-500">
            <h3 className="mb-2 text-gray-700 text-sm font-semibold">📊 Sprint Snapshot</h3>
            <div className="snapshot-grid grid grid-cols-3 gap-2">
                <SnapshotItem label="Status" value={data.status} id="sprint-status" />
                <SnapshotItem label="Progress" value={data.progress} id="sprint-progress" />
                <SnapshotItem label="Days Left" value={data.daysRemaining} id="days-remaining" />
            </div>
          </div>
          
          {/* Task Status */}
          <div className="task-status p-2 bg-white rounded-lg shadow-xs border-l-2 border-green-500">
            <h3 className="mb-2 text-gray-700 text-sm font-semibold">✅ Task Status</h3>
            <div className="status-grid grid grid-cols-3 gap-1">
                <StatusItem label="To Do" value={data.todo} id="todo-count" color="gray" />
                <StatusItem label="In Progress" value={data.inprogress} id="inprogress-count" color="gray" />
                <StatusItem label="Done" value={data.done} id="done-count" color="gray" />
                <StatusItem label="Blockers" value={data.blockers} id="blockers-count" color="red" />
                <StatusItem label="Behind" value={data.behind} id="behind-count" color="yellow" />
            </div>
          </div>
          
          {/* Weekly Changes */}
          <div className="weekly-changes p-2 bg-white rounded-lg shadow-xs border-l-2 border-yellow-500">
            <h3 className="mb-2 text-gray-700 text-sm font-semibold">📈 Weekly Changes</h3>
            <div className="changes-grid grid grid-cols-2 gap-1">
                <StatusItem label="Resolved" value={data.resolvedBlockers} id="resolved-blockers" color="green" />
                <StatusItem label="To Do → Progress" value={data.todoInprogress} id="todo-inprogress" color="blue" />
                <StatusItem label="Progress → Done" value={data.inprogressDone} id="inprogress-done" color="green" />
                <StatusItem label="Slippage" value={data.slippageRate} id="slippage-rate" color="red" />
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="right-column space-y-3">
          {/* Agile Metrics */}
          <div className="agile-metrics p-2 bg-white rounded-lg shadow-xs border-l-2 border-blue-500">
            <h3 className="mb-2 text-gray-700 text-sm font-semibold">🚀 Agile Metrics</h3>
            <div className="metrics-grid grid grid-cols-2 gap-2 mb-2">
              <div className="metric-item p-2 bg-gradient-to-br from-blue-50 to-blue-100 rounded text-center border border-blue-200">
                <div className="metric-label text-[10px] text-blue-600 mb-0.5 font-medium">Velocity</div>
                <div className="metric-value text-lg font-bold text-blue-800">{agileMetrics.velocity}</div>
                <div className="metric-subtext text-[10px] text-blue-500">points</div>
              </div>
              
              <div className="metric-item p-2 bg-gradient-to-br from-green-50 to-green-100 rounded text-center border border-green-200">
                <div className="metric-label text-[10px] text-green-600 mb-0.5 font-medium">Team Score</div>
                <div className="metric-value text-lg font-bold text-green-800">{agileMetrics.score}</div>
                <div className="metric-subtext text-[10px] text-green-500">performance</div>
              </div>
            </div>
            
            {/* Burndown Chart */}
            <BurndownChart />
          </div>

          {/* Historical Metrics */}
          <div className="historical-metrics p-2 bg-white rounded-lg shadow-xs border-l-2 border-purple-500">
            <h3 className="mb-2 text-gray-700 text-sm font-semibold">📈 Historical Metrics</h3>
            <div className="metrics-grid grid grid-cols-2 gap-2">
              {projectMetrics.map((metric, index) => (
                <MetricItemComponent key={index} {...metric} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface HistoryViewProps {
  selectedVersion: string;
  // Add props for your actual history data here
  dataAvailable: boolean; // <-- NEW PROP
}

const HistoryView: React.FC = () => {
  // Helper component for timeline items
  const TimelineItem: React.FC<MilestoneItem & { index: number }> = ({ date, title, desc, index }) => (
      <div className="timeline-item relative mb-4">
          {/* Dynamic color for the dot */}
          <div className="absolute -left-[7px] top-1 h-3 w-3 bg-blue-600 rounded-full border-2 border-white shadow-sm"></div>
          <div className="timeline-content pl-3">
              <div className="timeline-date text-xs text-gray-500 mb-1">{date}</div>
              <div className="p-2 bg-gray-50 rounded border-l-2 border-blue-500 shadow-xs">
                  <div className="milestone-title font-semibold text-gray-800 text-sm">{title}</div>
                  <div className="milestone-desc text-xs text-gray-600">{desc}</div>
              </div>
          </div>
      </div>
  );
  
  return (
      <div id="history-view" className="view-content">
          <h2 className="text-xl font-bold mb-4 text-gray-800 sticky top-0 bg-white py-3 z-10 border-b border-gray-200 -mt-6 -mx-6 px-6 shadow-sm">Project History & Milestones</h2>
          
          <div className="milestones-timeline mb-6">
              <h3 className="text-lg font-semibold mb-3 text-gray-700">Key Milestones</h3>
              <div className="timeline relative pl-4">
                  <div className="absolute left-2 top-0 h-full w-0.5 bg-gray-200"></div>
                  {projectMilestones.map((milestone, index) => (
                      <TimelineItem key={index} {...milestone} index={index} />
                  ))}
              </div>
          </div>
      </div>
  );

  

  
};

// ----------------------------------------------------------------------
// --- Right Sidebar Component ---
// ----------------------------------------------------------------------

const RightSidebar: React.FC = () => {
  // Helper component for compact timeline items
  const CompactTimelineItem: React.FC<DeploymentItem> = ({ date, title, status, planned }) => (
    <div className="timeline-item relative mb-2">
      {/* Dynamic color for the dot, using a ternary to ensure tailwind classes are fully written out */}
      <div className={`absolute -left-[7px] top-1 h-2.5 w-2.5 
            ${status === 'green' ? 'bg-green-500' : status === 'orange' ? 'bg-orange-500' : 'bg-red-500'} 
            rounded-full border-2 border-white shadow-sm`}>
      </div>
      <div className="timeline-content pl-3">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-0.5">
          <span>{date}</span>
        </div>
        {/* Dynamic color for the border and background */}
        <div className={`p-1.5 
            ${status === 'green' ? 'bg-green-50 border-l-2 border-green-500' : status === 'orange' ? 'bg-orange-50 border-l-2 border-orange-500' : 'bg-red-50 border-l-2 border-red-500'} 
            rounded shadow-xs`}>
          <div className="deployment-title font-medium text-gray-800 text-sm">{title}</div>
          {planned && <div className="deployment-status text-xs text-red-600 mt-0.5">Planned GO-LIVE: {planned}</div>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="card card-scrollable bg-white rounded-xl shadow-md p-6 transition-transform duration-300 hover:-translate-y-1">
      
      {/* Upcoming Deployments */}
      <h3 className="text-lg font-semibold mb-3">Upcoming Deployments</h3>
      <div className="deployment-list compact-timeline">
        <div className="timeline relative pl-4">
          <div className="absolute left-2 top-0 h-full w-0.5 bg-gray-200"></div>
          {deploymentData.map((item, index) => (
            <CompactTimelineItem key={index} {...item} />
          ))}
        </div>
      </div>

      {/* Deployed Projects */}
      <h3 className="text-lg font-semibold my-3">Deployed Projects</h3>
      <div className="deployment-list compact-timeline">
        <div className="timeline relative pl-4">
          <div className="absolute left-2 top-0 h-full w-0.5 bg-gray-200"></div>
          {deployedData.map((item, index) => (
            <CompactTimelineItem key={index} {...item} />
          ))}
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// --- Main Dashboard Component ---
// ----------------------------------------------------------------------

const Dashboard: React.FC = () => {
  // State management to replace vanilla JS DOM manipulation and global variables
  const [activeView, setActiveView] = useState<View>('home');
  const [selectedStream, setSelectedStream] = useState<Stream>('');
  const [selectedVersion, setSelectedVersion] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const searchWrapper = document.querySelector('.search-wrapper');
      if (searchWrapper && !searchWrapper.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const renderActiveView = useCallback(() => {
    const props = { selectedStream, selectedVersion };

    switch (activeView) {
      case 'home':
        return <HomeView />;
      case 'kanban':
        return <KanbanView {...props} />;
      case 'scrum':
        return <ScrumView {...props} />;
      case 'history':
        return <HistoryView />;
      default:
        return <HomeView />;
    }
  }, [activeView, selectedStream, selectedVersion]);

  // Add these functions here:
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    // Search through all build versions across all streams
    const results: string[] = [];
    Object.values(streamVersions).forEach(versions => {
      versions.forEach(version => {
        if (version.toLowerCase().includes(query.toLowerCase())) {
          results.push(version);
        }
      });
    });

    setSearchResults(results);
    setShowResults(true);
  }, []);

  const handleSearchResultClick = useCallback((version: string) => {
    // Find which stream this version belongs to
    let foundStream: Stream = '';
    Object.entries(streamVersions).forEach(([stream, versions]) => {
      if (versions.includes(version)) {
        foundStream = stream as Stream;
      }
    });

    if (foundStream) {
      setSelectedStream(foundStream);
      setSelectedVersion(version);
      setActiveView("kanban"); // Switch to kanban view to show the selected project
    }

    setShowResults(false);
    setSearchQuery('');
  }, [setSelectedStream, setSelectedVersion, setActiveView]);

  // Helper function to determine grid columns based on active view
  const getGridTemplateColumns = (activeView: View): string => {
    switch (activeView) {
        case 'home':
            return '78% 22%'; // Home view with deployments column
        case 'kanban':
        case 'scrum':
        case 'history':
            return '18% 60% 22%'; // Three-column layout for other views
        default:
            return '78% 22%'; // Fallback
    }
};

  return (
    <div id="main-dashboard" className="page active-page bg-white">
      <div className="container mx-auto p-5 max-w-screen-2xl">
        {/* Dashboard Header */}
        <div className="dashboard-header flex justify-between items-center mb-2 pb-4 border-b border-gray-200 gap-4 flex-nowrap">
          <div className="header-left flex-shrink-0">
            <h1 className="text-3xl font-bold text-blue-600">
              Project Management Dashboard
            </h1>


            {/*Last Updated Statement */}
            <p className="text-sm text-gray-500 mt-1">
              Last updated: {new Date().toLocaleString()} {/* You can replace this with dynamic data */}
            </p>
          </div>

          <div className="header-center flex-grow flex justify-center">
            <ViewNavigation activeView={activeView} onSwitchView={setActiveView} />
          </div>
  
          {/* Search Container - Always visible in all views */}
          <div className="search-container flex-grow flex justify-end max-w-md">
            <div className="search-wrapper relative w-full max-w-sm">
              <input
                type="text"
                className="search-bar w-full h-10 py-2 pr-4 pl-10 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => searchQuery.trim() && setShowResults(true)}
              />
              <i className="fas fa-search search-icon absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
  
              {/* Search Results Dropdown */}
              {showResults && searchResults.length > 0 && (
                <div className="search-results absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 mt-1">
                  {searchResults.map((result, index) => (
                    <div
                      key={index}
                      className="search-result-item p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors duration-150"
                      onClick={() => handleSearchResultClick(result)}
                    >
                      <div className="text-sm font-medium text-gray-800">{result}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {Object.entries(streamVersions).find(([stream, versions]) =>
                          versions.includes(result)
                        )?.[0]} Stream
                      </div>
                    </div>
                  ))}
                </div>
              )}
  
              {/* No Results Message */}
              {showResults && searchQuery.trim() && searchResults.length === 0 && (
                <div className="search-results absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 mt-1 p-4">
                  <div className="text-sm text-gray-500 text-center">
                    No projects found for "{searchQuery}"
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
  
        {/* Dashboard Grid */}
        <div 
          id="dashboard-grid" 
          className="dashboard-grid grid gap-6"
          style={{
            gridTemplateColumns: getGridTemplateColumns(activeView)
          }}
        >
          {/* Left Column (Sidebar) - Only visible in kanban, scrum, history views */}
          {['kanban', 'scrum', 'history'].includes(activeView) && (
            <LeftSidebar
              selectedStream={selectedStream}
              setSelectedStream={setSelectedStream}
              selectedVersion={selectedVersion}
              setSelectedVersion={setSelectedVersion}
              activeView={activeView}
              onSwitchView={setActiveView}
              blockersByStream={homeData.blockersByStream}
            />
          )}
  
          {/* Center Column (Active View) - Adjusts width based on sidebar visibility */}
          <div 
            className={`card card-scrollable bg-white rounded-xl shadow-md p-6 transition-all duration-300 ${
              activeView === 'upload' 
                ? 'min-h-[400px] flex items-center justify-center' 
                : 'hover:-translate-y-1'
            } ${
              activeView === 'home' ? 'col-span-1' : 
              activeView === 'upload' ? 'col-span-full' : ''
            }`}
          > 
            {renderActiveView()} 
          </div>
  
          {/* Right Column (Deployments) - Hidden only in Upload view */}
          {activeView !== 'upload' && <RightSidebar />}
        </div>
      </div>
    </div>
  );
};



export default Dashboard;
