import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { 
  FaLightbulb, 
  FaPlug, 
  FaCog, 
  FaBolt,
  FaChartPie,
  FaChartBar,
  FaChartLine
} from 'react-icons/fa';

const Visualization = ({ results }) => {
  if (!results) return null;

  // Данные для круговой диаграммы распределения мощности
  const powerDistributionData = [
    { name: 'Освещение', value: results.lighting.P_total_W / 1000, color: '#3B82F6' },
    { name: 'Розетки', value: results.sockets.P_calculated, color: '#10B981' },
    { name: 'Электроприёмники', value: results.equipment.total_P, color: '#8B5CF6' }
  ];

  // Данные для столбчатой диаграммы токов
  const currentData = [
    { name: 'Освещение', ток: results.lighting.I_A, color: '#3B82F6' },
    { name: 'Розетки', ток: results.sockets.I_calculated, color: '#10B981' },
    { name: 'Электроприёмники', ток: results.equipment.total_I, color: '#8B5CF6' },
    { name: 'Общий', ток: results.total_power.I_total, color: '#F59E0B' }
  ];

  // Данные для графика мощности по типам
  const powerTypesData = [
    { name: 'Активная', P: results.total_power.P_total, Q: 0, S: 0 },
    { name: 'Реактивная', P: 0, Q: results.total_power.Q_total, S: 0 },
    { name: 'Полная', P: 0, Q: 0, S: results.total_power.S_total }
  ];

  // Данные для детализации электроприёмников
  const equipmentData = results.equipment.equipment_details.map((eq, index) => ({
    name: eq.name,
    мощность: eq.P_calculated,
    color: `hsl(${index * 60}, 70%, 50%)`
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value.toFixed(2)} {entry.dataKey === 'ток' ? 'А' : 'кВт'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* Заголовок */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
          <FaChartPie className="text-blue-600" />
          Визуализация результатов
        </h2>
        <p className="text-gray-600">Графики и диаграммы расчёта электроснабжения</p>
      </div>

      {/* Основные показатели */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <FaLightbulb className="text-2xl text-blue-600" />
            <h3 className="font-semibold text-blue-800">Освещение</h3>
          </div>
          <p className="text-2xl font-bold text-blue-600">{results.lighting.num_lamps}</p>
          <p className="text-sm text-blue-700">ламп</p>
          <p className="text-lg font-semibold text-blue-600 mt-2">{results.lighting.P_total_W.toFixed(0)} Вт</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <FaPlug className="text-2xl text-green-600" />
            <h3 className="font-semibold text-green-800">Розетки</h3>
          </div>
          <p className="text-2xl font-bold text-green-600">{results.sockets.P_calculated.toFixed(1)}</p>
          <p className="text-sm text-green-700">кВт</p>
          <p className="text-lg font-semibold text-green-600 mt-2">{results.sockets.I_calculated.toFixed(1)} А</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <FaCog className="text-2xl text-purple-600" />
            <h3 className="font-semibold text-purple-800">ЭП</h3>
          </div>
          <p className="text-2xl font-bold text-purple-600">{results.equipment.equipment_details.length}</p>
          <p className="text-sm text-purple-700">шт.</p>
          <p className="text-lg font-semibold text-purple-600 mt-2">{results.equipment.total_P.toFixed(1)} кВт</p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl shadow-lg">
          <div className="flex items-center gap-3 mb-3">
            <FaBolt className="text-2xl text-orange-600" />
            <h3 className="font-semibold text-orange-800">Трансформатор</h3>
          </div>
          <p className="text-2xl font-bold text-orange-600">{results.transformer.selected_power}</p>
          <p className="text-sm text-orange-700">кВА</p>
          <p className="text-lg font-semibold text-orange-600 mt-2">{results.transformer.transformer_type}</p>
        </div>
      </div>

      {/* Графики */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Круговая диаграмма распределения мощности */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FaChartPie className="text-blue-600" />
            Распределение активной мощности
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={powerDistributionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value.toFixed(1)} кВт`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {powerDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value.toFixed(2)} кВт`, 'Мощность']} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Столбчатая диаграмма токов */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FaChartBar className="text-green-600" />
            Распределение токов
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={currentData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="ток" fill="#8884d8">
                {currentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* График типов мощности */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FaChartLine className="text-purple-600" />
          Типы мощности
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={powerTypesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="P" stroke="#3B82F6" strokeWidth={3} name="Активная (кВт)" />
            <Line type="monotone" dataKey="Q" stroke="#10B981" strokeWidth={3} name="Реактивная (кВАр)" />
            <Line type="monotone" dataKey="S" stroke="#8B5CF6" strokeWidth={3} name="Полная (кВА)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Детализация электроприёмников */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FaCog className="text-purple-600" />
          Мощность электроприёмников
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={equipmentData} layout="horizontal">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={100} />
            <Tooltip formatter={(value) => [`${value.toFixed(2)} кВт`, 'Мощность']} />
            <Bar dataKey="мощность">
              {equipmentData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Сводная таблица */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Сводная таблица результатов</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-200 px-4 py-2 text-left">Показатель</th>
                <th className="border border-gray-200 px-4 py-2 text-left">Освещение</th>
                <th className="border border-gray-200 px-4 py-2 text-left">Розетки</th>
                <th className="border border-gray-200 px-4 py-2 text-left">ЭП</th>
                <th className="border border-gray-200 px-4 py-2 text-left">Итого</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-200 px-4 py-2 font-medium">Активная мощность, кВт</td>
                <td className="border border-gray-200 px-4 py-2">{(results.lighting.P_total_W/1000).toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2">{results.sockets.P_calculated.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2">{results.equipment.total_P.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2 font-semibold bg-blue-50">{results.total_power.P_total.toFixed(2)}</td>
              </tr>
              <tr>
                <td className="border border-gray-200 px-4 py-2 font-medium">Реактивная мощность, кВАр</td>
                <td className="border border-gray-200 px-4 py-2">{results.lighting.Q_kvar.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2">{results.sockets.Q_calculated.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2">{results.equipment.total_Q.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2 font-semibold bg-green-50">{results.total_power.Q_total.toFixed(2)}</td>
              </tr>
              <tr>
                <td className="border border-gray-200 px-4 py-2 font-medium">Полная мощность, кВА</td>
                <td className="border border-gray-200 px-4 py-2">{results.lighting.S_kVA.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2">{results.sockets.S_calculated.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2">{results.equipment.total_S.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2 font-semibold bg-purple-50">{results.total_power.S_total.toFixed(2)}</td>
              </tr>
              <tr>
                <td className="border border-gray-200 px-4 py-2 font-medium">Ток, А</td>
                <td className="border border-gray-200 px-4 py-2">{results.lighting.I_A.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2">{results.sockets.I_calculated.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2">{results.equipment.total_I.toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2 font-semibold bg-orange-50">{results.total_power.I_total.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Visualization;
















