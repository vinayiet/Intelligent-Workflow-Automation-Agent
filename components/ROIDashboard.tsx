'use client'

import React, { useEffect, useState } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface ROIData {
  date: string
  timeSaved: number
  tasksAutomated: number
  totalRuns: number
}

export function ROIDashboard() {
  const [data, setData] = useState<ROIData[]>([])
  const [stats, setStats] = useState({
    totalTimeSaved: 0,
    totalTasksAutomated: 0,
    totalRuns: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // TODO: Fetch ROI data from API
    const mockData: ROIData[] = [
      { date: 'Mon', timeSaved: 120, tasksAutomated: 8, totalRuns: 12 },
      { date: 'Tue', timeSaved: 150, tasksAutomated: 10, totalRuns: 15 },
      { date: 'Wed', timeSaved: 130, tasksAutomated: 9, totalRuns: 13 },
      { date: 'Thu', timeSaved: 180, tasksAutomated: 12, totalRuns: 18 },
      { date: 'Fri', timeSaved: 200, tasksAutomated: 14, totalRuns: 20 },
    ]

    setData(mockData)
    setStats({
      totalTimeSaved: mockData.reduce((sum, d) => sum + d.timeSaved, 0),
      totalTasksAutomated: mockData.reduce((sum, d) => sum + d.tasksAutomated, 0),
      totalRuns: mockData.reduce((sum, d) => sum + d.totalRuns, 0),
    })
    setLoading(false)
  }, [])

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 bg-secondary rounded-lg border border-gray-600">
          <p className="text-gray-400 text-sm">Total Time Saved</p>
          <p className="text-3xl font-bold mt-2">{stats.totalTimeSaved}</p>
          <p className="text-xs text-gray-500 mt-1">minutes</p>
        </div>
        <div className="p-6 bg-secondary rounded-lg border border-gray-600">
          <p className="text-gray-400 text-sm">Tasks Automated</p>
          <p className="text-3xl font-bold mt-2">{stats.totalTasksAutomated}</p>
          <p className="text-xs text-gray-500 mt-1">total</p>
        </div>
        <div className="p-6 bg-secondary rounded-lg border border-gray-600">
          <p className="text-gray-400 text-sm">Automation Runs</p>
          <p className="text-3xl font-bold mt-2">{stats.totalRuns}</p>
          <p className="text-xs text-gray-500 mt-1">total</p>
        </div>
      </div>

      {/* Time Saved Chart */}
      <div className="p-6 bg-secondary rounded-lg border border-gray-600">
        <h3 className="font-semibold mb-4">Time Saved Over Time</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="date" stroke="#999" />
            <YAxis stroke="#999" />
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #444' }} />
            <Legend />
            <Line
              type="monotone"
              dataKey="timeSaved"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: '#3b82f6', r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Tasks Automated Chart */}
      <div className="p-6 bg-secondary rounded-lg border border-gray-600">
        <h3 className="font-semibold mb-4">Tasks Automated vs Runs</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="date" stroke="#999" />
            <YAxis stroke="#999" />
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #444' }} />
            <Legend />
            <Bar dataKey="tasksAutomated" fill="#3b82f6" name="Tasks Automated" />
            <Bar dataKey="totalRuns" fill="#8b5cf6" name="Total Runs" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Export Button */}
      <button className="px-6 py-2 bg-accent text-white rounded-lg hover:bg-blue-600 transition">
        📊 Export Report as PDF
      </button>
    </div>
  )
}
