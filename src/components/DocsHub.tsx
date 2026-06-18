import React, { useState } from 'react';
import { dbSchemaDoc, springBootApiDoc, navigationFlowDoc, folderStructureDoc, stateManagementDoc, developmentRoadmapDoc } from '../documentationData';
import { Database, Network, FolderTree, Route, Layers, Sparkles, Copy, Check } from 'lucide-react';

export function DocsHub() {
  const [activeTab, setActiveTab] = useState<'db' | 'api' | 'nav' | 'structure' | 'redux' | 'roadmap'>('db');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl text-slate-100 flex flex-col h-full overflow-hidden">
      {/* Title Header */}
      <div className="mb-6">
        <div className="flex items-center space-x-2.5 text-purple-400 mb-2">
          <Sparkles className="w-5 h-5" />
          <span className="font-mono text-sm tracking-widest font-semibold uppercase">Architecture & Documentation Hub</span>
        </div>
        <h2 className="text-3xl font-sans tracking-tight font-bold text-white">Spring Boot + MySQL + React Native</h2>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Complete structural specifications, operational contracts, database catalogs, and rollout steps designed for your standard enterprise portfolio.
        </p>
      </div>

      {/* Docs Tabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3 mb-6 select-none">
        {[
          { id: 'db', label: 'Relational Database Schema (MySQL)', icon: Database },
          { id: 'api', label: 'API Specifications (Swagger REST)', icon: Route },
          { id: 'nav', label: 'Navigation Layout Flows', icon: Network },
          { id: 'structure', label: 'Codebase Directories', icon: FolderTree },
          { id: 'redux', label: 'Redux State Architecture', icon: Layers },
          { id: 'roadmap', label: '8-Week Production Roadmap', icon: Sparkles },
        ].map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg font-sans text-xs transition duration-200 cursor-pointer ${
                isActive
                  ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-900/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-750 hover:text-white'
              }`}
            >
              <IconComponent className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Tab Body */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {activeTab === 'db' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Visual ER diagram mapping built with beautiful SVGs */}
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-mono uppercase tracking-wider text-purple-400 mb-4 font-semibold">Entity-Relationship Visual Map Diagram</h3>
              
              <div className="w-full overflow-x-auto select-none py-2">
                <div className="min-w-[650px] flex justify-between items-center bg-slate-950 p-6 rounded-lg border border-slate-850 relative">
                  
                  {/* Entity 1: User */}
                  <div className="w-44 bg-slate-900 border-2 border-indigo-500 rounded-md p-3 shadow-md">
                    <div className="bg-indigo-900/40 text-indigo-300 font-mono text-[10.5px] py-0.5 px-1.5 rounded font-bold text-center mb-2">users</div>
                    <div className="space-y-1 text-[10px] font-mono text-slate-300">
                      <div className="text-green-400">🔑 id <span className="text-slate-500">(PK)</span></div>
                      <div>• name</div>
                      <div>• mobile <span className="text-amber-500/80">(UQ)</span></div>
                      <div>• email</div>
                      <div>• password_hash</div>
                      <div>• role</div>
                      <div>• hub_points</div>
                    </div>
                  </div>

                  {/* Connecting line User to address */}
                  <div className="flex-1 h-[2px] bg-slate-800 relative mx-2">
                    <div className="absolute -top-3 left-1/4 text-[8px] font-mono text-slate-500">1</div>
                    <div className="absolute -top-3 right-1/4 text-[8px] font-mono text-slate-500">N</div>
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] font-mono text-indigo-400 bg-slate-950 px-1">Shipping</div>
                  </div>

                  {/* Entity 2: Addresses */}
                  <div className="w-44 bg-slate-900 border-2 border-purple-500 rounded-md p-3 shadow-md">
                    <div className="bg-purple-900/40 text-purple-300 font-mono text-[10.5px] py-0.5 px-1.5 rounded font-bold text-center mb-2">addresses</div>
                    <div className="space-y-1 text-[10px] font-mono text-slate-300">
                      <div className="text-green-400">🔑 id <span className="text-slate-500">(PK)</span></div>
                      <div className="text-purple-400">🔗 user_id <span className="text-slate-500">(FK)</span></div>
                      <div>• name</div>
                      <div>• mobile</div>
                      <div>• address_line</div>
                      <div>• city</div>
                      <div>• state</div>
                      <div>• pincode</div>
                    </div>
                  </div>

                  {/* Connecting lines User to orders etc */}
                  <div className="flex-1 h-[2px] bg-slate-800 relative mx-2">
                    <div className="absolute -top-3 left-1/4 text-[8px] font-mono text-slate-500">1</div>
                    <div className="absolute -top-3 right-1/4 text-[8px] font-mono text-slate-500">N</div>
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] font-mono text-purple-400 bg-slate-950 px-1">Checkout</div>
                  </div>

                  {/* Entity 3: Orders */}
                  <div className="w-44 bg-slate-900 border-2 border-emerald-500 rounded-md p-3 shadow-md">
                    <div className="bg-emerald-900/40 text-emerald-300 font-mono text-[10.5px] py-0.5 px-1.5 rounded font-bold text-center mb-2">orders</div>
                    <div className="space-y-1 text-[10px] font-mono text-slate-300">
                      <div className="text-green-400">🔑 id <span className="text-slate-500">(PK)</span></div>
                      <div className="text-indigo-400">🔗 user_id <span className="text-slate-500">(FK)</span></div>
                      <div className="text-purple-400">🔗 address_id <span className="text-slate-500">(FK)</span></div>
                      <div>• delivery_slot</div>
                      <div>• total_amount</div>
                      <div>• discount_amount</div>
                      <div>• coupon_applied</div>
                      <div>• payment_method</div>
                      <div>• payment_status</div>
                      <div>• order_status</div>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* Catalog tables */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {dbSchemaDoc.map((tabDoc) => (
                <div key={tabDoc.table} className="bg-slate-950/40 border border-slate-800 rounded-xl p-5 flex flex-col">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
                      <span className="font-mono text-sm font-bold text-white">Table: {tabDoc.table}</span>
                    </div>
                    <button
                      onClick={() => handleCopy(tabDoc.sql, `sql-${tabDoc.table}`)}
                      className="text-slate-400 hover:text-white transition duration-200 cursor-pointer"
                      title="Copy MySQL DDL"
                    >
                      {copiedText === `sql-${tabDoc.table}` ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mb-4">{tabDoc.description}</p>
                  
                  {/* Field definitions table */}
                  <div className="flex-1 overflow-x-auto min-h-[140px]">
                    <table className="w-full text-left text-[11px] font-sans">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-1 px-1">Column</th>
                          <th className="py-1 px-1">Type Constraint</th>
                          <th className="py-1 px-1">Usage Summary</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850">
                        {tabDoc.fields.map((field) => (
                          <tr key={field.name} className="hover:bg-slate-800/20 text-slate-300">
                            <td className="py-1 px-1 font-mono font-medium text-purple-300">{field.name}</td>
                            <td className="py-1 px-1 font-mono text-slate-400">{field.type}</td>
                            <td className="py-1 px-1 text-[10.5px] text-slate-400">{field.desc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Schema Display */}
                  <div className="mt-4 bg-slate-950 p-3 rounded border border-slate-850">
                    <pre className="text-[10px] font-mono text-green-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">{tabDoc.sql}</pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="space-y-8 animate-fadeIn">
            {springBootApiDoc.map((category) => (
              <div key={category.category} className="space-y-4">
                <h3 className="text-md font-sans font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-2">
                  <div className="w-1.5 h-4 bg-purple-500 rounded"></div>
                  <span>{category.category}</span>
                </h3>

                <div className="space-y-4">
                  {category.endpoints.map((api, idx) => {
                    const isPost = api.method === 'POST';
                    const isPatch = api.method === 'PATCH';
                    const isGet = api.method === 'GET';
                    const methodColor = isPost 
                      ? 'bg-green-900/40 text-green-300 border-green-800/80' 
                      : isPatch 
                        ? 'bg-amber-900/40 text-amber-300 border-amber-800/80' 
                        : 'bg-blue-900/40 text-blue-300 border-blue-800/80';

                    return (
                      <div key={api.endpoint + idx} className="bg-slate-950/30 border border-slate-850 rounded-xl p-5 hover:border-slate-750 transition duration-200">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-3 gap-2">
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${methodColor}`}>
                              {api.method}
                            </span>
                            <span className="font-mono text-sm text-yellow-300">{api.endpoint}</span>
                          </div>
                          <span className="text-xs font-sans text-slate-400 font-medium">{api.desc}</span>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-3">
                          {/* Request Body parameters */}
                          {api.payload && (
                            <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-850 flex flex-col">
                              <div className="flex justify-between items-center mb-1.5">
                                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">REST Request Payload JSON</span>
                                <button
                                  onClick={() => handleCopy(api.payload!, `req-${api.endpoint}`)}
                                  className="text-slate-500 hover:text-white cursor-pointer"
                                  title="Copy Request Schema"
                                >
                                  {copiedText === `req-${api.endpoint}` ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                              <pre className="text-[10px] font-mono text-slate-300 leading-normal overflow-x-auto whitespace-pre">{api.payload}</pre>
                            </div>
                          )}

                          {/* Response Payload */}
                          <div className={`bg-slate-950 p-3.5 rounded-lg border border-slate-850 flex flex-col ${!api.payload ? 'col-span-2' : ''}`}>
                            <div className="flex justify-between items-center mb-1.5">
                              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">REST Response Body JSON (200 OK)</span>
                              <button
                                onClick={() => handleCopy(api.response, `res-${api.endpoint}`)}
                                className="text-slate-500 hover:text-white cursor-pointer"
                                title="Copy Response Schema"
                              >
                                {copiedText === `res-${api.endpoint}` ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                            <pre className="text-[10px] font-mono text-slate-300 leading-normal overflow-x-auto whitespace-pre">{api.response}</pre>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'nav' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-sm font-mono uppercase tracking-wider text-purple-400 font-semibold">React Navigation Stack Flow Maps</h3>
              <button
                onClick={() => handleCopy(navigationFlowDoc, 'navflow')}
                className="flex items-center space-x-1.5 bg-slate-850 hover:bg-slate-750 text-slate-300 px-3 py-1 rounded text-xs transition duration-200 cursor-pointer"
              >
                {copiedText === 'navflow' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Hierarchy</span>
              </button>
            </div>
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-850 overflow-x-auto">
              <pre className="text-xs font-mono text-purple-300 whitespace-pre leading-relaxed">{navigationFlowDoc}</pre>
            </div>
          </div>
        )}

        {activeTab === 'structure' && (
          <div className="space-y-4 animate-fadeIn font-mono text-xs">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-sm font-mono uppercase tracking-wider text-purple-400 font-semibold">Production Repository Tree</h3>
              <button
                onClick={() => handleCopy(folderStructureDoc, 'treeflow')}
                className="flex items-center space-x-1.5 bg-slate-850 hover:bg-slate-750 text-slate-300 px-3 py-1 rounded text-xs transition duration-200 cursor-pointer"
              >
                {copiedText === 'treeflow' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy File Tree</span>
              </button>
            </div>
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-850 text-slate-300 leading-relaxed overflow-x-auto">
              <pre className="whitespace-pre">{folderStructureDoc}</pre>
            </div>
          </div>
        )}

        {activeTab === 'redux' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-sm font-mono uppercase tracking-wider text-purple-400 font-semibold">Redux Toolkit Slices & Actions Plan</h3>
              <button
                onClick={() => handleCopy(stateManagementDoc, 'reduxflow')}
                className="flex items-center space-x-1.5 bg-slate-850 hover:bg-slate-750 text-slate-300 px-3 py-1 rounded text-xs transition duration-200 cursor-pointer"
              >
                {copiedText === 'reduxflow' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Architecture</span>
              </button>
            </div>
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-850 overflow-x-auto">
              <pre className="text-xs font-mono text-blue-300 whitespace-pre leading-relaxed">{stateManagementDoc}</pre>
            </div>
          </div>
        )}

        {activeTab === 'roadmap' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-sm font-mono uppercase tracking-wider text-purple-400 font-semibold">8-Week Actionable Roadmaps Checklist</h3>
              <button
                onClick={() => handleCopy(developmentRoadmapDoc, 'roadmapflow')}
                className="flex items-center space-x-1.5 bg-slate-850 hover:bg-slate-750 text-slate-300 px-3 py-1 rounded text-xs id-copy transition duration-200 cursor-pointer"
              >
                {copiedText === 'roadmapflow' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Schedule</span>
              </button>
            </div>
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-850 overflow-x-auto">
              <pre className="text-xs font-mono text-emerald-300 whitespace-pre leading-relaxed">{developmentRoadmapDoc}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
