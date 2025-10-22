import React, { useState } from 'react';
import './App.css';
import Visualization from './Visualization';
import RoomPlan from './RoomPlan';
import RoomImageGenerator from './RoomImageGenerator';

function App() {
  const [formData, setFormData] = useState({
    // Параметры помещения
    A: '',
    B: '',
    H: '',
    hp: '',
    hc: '',
    En: '',
    
    // Параметры освещения
    lampType: 'LED',
    power_W: '',
    cos_phi: '',
    L_rel: '',
    
    // Розеточная сеть
    num_sockets: '',
    
    // Электроприёмники
    equipment: [{ name: '', power_kW: '', cos_phi: '' }],
    
    // Электрические параметры
    U_nom: '',
    
    // Параметры электроснабжения
    supply_category: 2,
    U_HV: '',
    cable_length: '',
    total_cable_length: '',
    building_area: ''
  });

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('results');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEquipmentChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      equipment: prev.equipment.map((eq, i) => 
        i === index ? { ...eq, [field]: value } : eq
      )
    }));
  };

  const addEquipment = () => {
    setFormData(prev => ({
      ...prev,
      equipment: [...prev.equipment, { name: '', power_kW: '', cos_phi: '' }]
    }));
  };

  const removeEquipment = (index) => {
    setFormData(prev => ({
      ...prev,
      equipment: prev.equipment.filter((_, i) => i !== index)
    }));
  };

  const fillTestData = () => {
    // Данные из 1 варианта методических указаний
    setFormData({
      // Параметры помещения
      A: '50',
      B: '67',
      H: '3',
      hp: '0.7',
      hc: '0.3',
      En: '400',
      
      // Параметры освещения
      lampType: 'LED',
      power_W: '20',
      cos_phi: '0.95',
      L_rel: '2',
      
      // Розеточная сеть
      num_sockets: '10',
      
      // Электроприёмники (первые 5 из варианта 1)
      equipment: [
        { name: 'ЭП 1', power_kW: '1.2', cos_phi: '0.8' },
        { name: 'ЭП 2', power_kW: '5.2', cos_phi: '0.8' },
        { name: 'ЭП 3', power_kW: '3.7', cos_phi: '0.8' },
        { name: 'ЭП 4', power_kW: '6.2', cos_phi: '0.8' },
        { name: 'ЭП 5', power_kW: '8.6', cos_phi: '0.8' }
      ],
      
      // Электрические параметры
      U_nom: '380',
      
      // Параметры электроснабжения
      supply_category: 3,
      U_HV: '10',
      cable_length: '1250',
      total_cable_length: '21',
      building_area: '21'
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Валидация входных данных
    try {
      // Проверка размеров помещения
      if (parseFloat(formData.A) <= 0 || parseFloat(formData.B) <= 0 || parseFloat(formData.H) <= 0) {
        throw new Error('Размеры помещения должны быть положительными числами');
      }

      // Проверка высот
      const hp = parseFloat(formData.hp);
      const hc = parseFloat(formData.hc);
      const H = parseFloat(formData.H);
      
      if (hp < 0 || hc < 0) {
        throw new Error('Высоты подвеса и рабочей поверхности не могут быть отрицательными');
      }
      
      if (hp + hc >= H) {
        throw new Error('Сумма высот подвеса и рабочей поверхности не может быть больше или равна высоте помещения');
      }

      // Проверка освещённости
      if (parseFloat(formData.En) <= 0) {
        throw new Error('Нормативная освещённость должна быть положительным числом');
      }

      // Проверка параметров лампы
      if (parseFloat(formData.power_W) <= 0) {
        throw new Error('Мощность лампы должна быть положительным числом');
      }
      
      const cos_phi = parseFloat(formData.cos_phi);
      if (cos_phi <= 0 || cos_phi > 1) {
        throw new Error('Коэффициент мощности должен быть в диапазоне (0, 1]');
      }

      // Проверка расстояния между светильниками
      if (parseFloat(formData.L_rel) <= 0) {
        throw new Error('Расстояние между светильниками должно быть положительным числом');
      }

      // Проверка напряжения
      if (parseFloat(formData.U_nom) <= 0) {
        throw new Error('Номинальное напряжение должно быть положительным числом');
      }

      const requestData = {
        A: parseFloat(formData.A),
        B: parseFloat(formData.B),
        H: parseFloat(formData.H),
        hp: parseFloat(formData.hp),
        hc: parseFloat(formData.hc),
        En: parseFloat(formData.En),
        lamp: {
          type: formData.lampType,
          power_W: parseFloat(formData.power_W),
          cos_phi: parseFloat(formData.cos_phi)
        },
        L_rel: parseFloat(formData.L_rel),
        num_sockets: parseInt(formData.num_sockets),
        equipment: formData.equipment
          .filter(eq => eq.name && eq.power_kW && eq.cos_phi)
          .map(eq => ({
            name: eq.name,
            power_kW: parseFloat(eq.power_kW),
            cos_phi: parseFloat(eq.cos_phi)
          })),
        U_nom: parseFloat(formData.U_nom),
        supply_category: parseInt(formData.supply_category),
        U_HV: parseFloat(formData.U_HV),
        cable_length: parseFloat(formData.cable_length),
        total_cable_length: parseFloat(formData.total_cable_length),
        building_area: parseFloat(formData.building_area)
      };

      const response = await fetch('http://localhost:8000/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        let errorMessage = 'Ошибка сервера';
        try {
          const errorData = await response.json();
          errorMessage = errorData.detail || errorData.message || JSON.stringify(errorData);
        } catch (e) {
          errorMessage = `Ошибка ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Калькулятор электроснабжения производственного цеха
          </h1>
          <p className="text-gray-600">
            Расчёт освещения, розеточной сети, электроприёмников и выбор трансформатора
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Форма ввода */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-gray-800">
                Параметры проекта электроснабжения
              </h2>
              <button
                type="button"
                onClick={fillTestData}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
                title="Заполнить данными из варианта 1 методических указаний"
              >
                Заполнить тестовыми данными
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Параметры помещения */}
              <div>
                <h3 className="text-lg font-medium text-gray-700 mb-4">
                  Параметры помещения
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Длина (A), м
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="A"
                      value={formData.A}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Ширина (B), м
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="B"
                      value={formData.B}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Высота (H), м
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="H"
                      value={formData.H}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Высота подвеса (hp), м
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="hp"
                      value={formData.hp}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Высота рабочей поверхности (hc), м
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="hc"
                      value={formData.hc}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Нормативная освещённость (En), лк
                    </label>
                    <input
                      type="number"
                      step="1"
                      name="En"
                      value={formData.En}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Параметры лампы */}
              <div>
                <h3 className="text-lg font-medium text-gray-700 mb-4">
                  Параметры лампы
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Тип лампы
                    </label>
                    <select
                      name="lampType"
                      value={formData.lampType}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="LED">LED</option>
                      <option value="Люминесцентная">Люминесцентная</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Световой поток, лм
                      </label>
                      <input
                        type="number"
                        step="1"
                        name="lumen"
                        value={formData.lumen}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Мощность, Вт
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        name="power_W"
                        value={formData.power_W}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Коэффициент мощности (cos φ)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="1"
                        name="cos_phi"
                        value={formData.cos_phi}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Номинальное напряжение, В
                      </label>
                      <input
                        type="number"
                        step="1"
                        name="U_nom"
                        value={formData.U_nom}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Относительная длина (L_rel), м
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="L_rel"
                      value={formData.L_rel}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Розеточная сеть */}
              <div>
                <h3 className="text-lg font-medium text-gray-700 mb-4">
                  Розеточная сеть
                </h3>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Количество розеток
                  </label>
                  <input
                    type="number"
                    step="1"
                    name="num_sockets"
                    value={formData.num_sockets}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Электроприёмники */}
              <div>
                <h3 className="text-lg font-medium text-gray-700 mb-4">
                  Электроприёмники цеха
                </h3>
                {formData.equipment.map((eq, index) => (
                  <div key={index} className="grid grid-cols-3 gap-4 mb-4 p-4 border border-gray-200 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Наименование
                      </label>
                      <input
                        type="text"
                        value={eq.name}
                        onChange={(e) => handleEquipmentChange(index, 'name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="ЭП 1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Мощность, кВт
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={eq.power_kW}
                        onChange={(e) => handleEquipmentChange(index, 'power_kW', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        cos φ
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="1"
                          value={eq.cos_phi}
                          onChange={(e) => handleEquipmentChange(index, 'cos_phi', e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {formData.equipment.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeEquipment(index)}
                            className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addEquipment}
                  className="w-full py-2 px-4 border-2 border-dashed border-gray-300 rounded-md text-gray-600 hover:border-blue-500 hover:text-blue-500 transition-colors"
                >
                  + Добавить электроприёмник
                </button>
              </div>

              {/* Параметры электроснабжения */}
              <div>
                <h3 className="text-lg font-medium text-gray-700 mb-4">
                  Параметры электроснабжения
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Номинальное напряжение, В
                    </label>
                    <input
                      type="number"
                      step="1"
                      name="U_nom"
                      value={formData.U_nom}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Категория электроснабжения
                    </label>
                    <select
                      name="supply_category"
                      value={formData.supply_category}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={1}>1-я категория</option>
                      <option value={2}>2-я категория</option>
                      <option value={3}>3-я категория</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Напряжение ВН, кВ
                    </label>
                    <select
                      name="U_HV"
                      value={formData.U_HV}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Выберите</option>
                      <option value={6}>6 кВ</option>
                      <option value={10}>10 кВ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Длина кабельной линии, м
                    </label>
                    <input
                      type="number"
                      step="1"
                      name="cable_length"
                      value={formData.cable_length}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Суммарная длина КЛ, км
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      name="total_cable_length"
                      value={formData.total_cable_length}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Площадь здания ТП, м²
                    </label>
                    <input
                      type="number"
                      step="1"
                      name="building_area"
                      value={formData.building_area}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md form-input focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Расчёт...' : 'Рассчитать проект электроснабжения'}
              </button>
            </form>

            {error && (
              <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
                {error}
              </div>
            )}
          </div>

          {/* Результаты */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-gray-800">
                Результаты расчёта
              </h2>
              {results && (
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setActiveTab('results')}
                    className={`px-4 py-2 rounded-md transition-colors ${
                      activeTab === 'results'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    📊 Таблицы
                  </button>
                  <button
                    onClick={() => setActiveTab('visualization')}
                    className={`px-4 py-2 rounded-md transition-colors ${
                      activeTab === 'visualization'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    📈 Графики
                  </button>
                  <button
                    onClick={() => setActiveTab('roomplan')}
                    className={`px-4 py-2 rounded-md transition-colors ${
                      activeTab === 'roomplan'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    🏢 Схема
                  </button>
                  <button
                    onClick={() => setActiveTab('image')}
                    className={`px-4 py-2 rounded-md transition-colors ${
                      activeTab === 'image'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    🎨 ИИ Изображение
                  </button>
                </div>
              )}
            </div>
            
            {results ? (
              activeTab === 'results' ? (
              <div className="space-y-6">
                {/* Суммарные результаты */}
                <div className="bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-lg">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">Суммарные показатели</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="result-card bg-white p-4 rounded-lg shadow-sm">
                      <h4 className="font-medium text-gray-700">Общая активная мощность</h4>
                      <p className="text-2xl font-bold text-blue-600">{results.total_power.P_total.toFixed(2)} кВт</p>
                    </div>
                    <div className="result-card bg-white p-4 rounded-lg shadow-sm">
                      <h4 className="font-medium text-gray-700">Общая реактивная мощность</h4>
                      <p className="text-2xl font-bold text-green-600">{results.total_power.Q_total.toFixed(2)} кВАр</p>
                    </div>
                    <div className="result-card bg-white p-4 rounded-lg shadow-sm">
                      <h4 className="font-medium text-gray-700">Общая полная мощность</h4>
                      <p className="text-2xl font-bold text-purple-600">{results.total_power.S_total.toFixed(2)} кВА</p>
                    </div>
                    <div className="result-card bg-white p-4 rounded-lg shadow-sm">
                      <h4 className="font-medium text-gray-700">Общий ток</h4>
                      <p className="text-2xl font-bold text-orange-600">{results.total_power.I_total.toFixed(2)} А</p>
                    </div>
                  </div>
                </div>

                {/* Освещение */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="text-lg font-medium text-blue-800 mb-3">Освещение</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-blue-700">Количество ламп:</span>
                      <p className="font-bold text-blue-600">{results.lighting.num_lamps}</p>
                    </div>
                    <div>
                      <span className="text-blue-700">Мощность освещения:</span>
                      <p className="font-bold text-blue-600">{results.lighting.P_total_W.toFixed(1)} Вт</p>
                    </div>
                    <div>
                      <span className="text-blue-700">Индекс помещения:</span>
                      <p className="font-bold text-blue-600">{results.lighting.index_i.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-blue-700">Коэффициент использования:</span>
                      <p className="font-bold text-blue-600">{(results.lighting.eta * 100).toFixed(1)}%</p>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-yellow-100 rounded">
                    <h4 className="font-medium text-yellow-800">Аварийное освещение</h4>
                    <p className="text-yellow-700">Освещённость: {results.lighting.emergency.En_a.toFixed(1)} лк</p>
                    <p className="text-yellow-700">Количество ламп: {results.lighting.emergency.num_emergency}</p>
                  </div>
                </div>

                {/* Розеточная сеть */}
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="text-lg font-medium text-green-800 mb-3">Розеточная сеть</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-green-700">Установленная мощность:</span>
                      <p className="font-bold text-green-600">{results.sockets.P_installed.toFixed(2)} кВт</p>
                    </div>
                    <div>
                      <span className="text-green-700">Расчётная мощность:</span>
                      <p className="font-bold text-green-600">{results.sockets.P_calculated.toFixed(2)} кВт</p>
                    </div>
                    <div>
                      <span className="text-green-700">Реактивная мощность:</span>
                      <p className="font-bold text-green-600">{results.sockets.Q_calculated.toFixed(2)} кВАр</p>
                    </div>
                    <div>
                      <span className="text-green-700">Ток:</span>
                      <p className="font-bold text-green-600">{results.sockets.I_calculated.toFixed(2)} А</p>
                    </div>
                  </div>
                </div>

                {/* Электроприёмники */}
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h3 className="text-lg font-medium text-purple-800 mb-3">Электроприёмники</h3>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <span className="text-purple-700">Общая активная мощность:</span>
                      <p className="font-bold text-purple-600">{results.equipment.total_P.toFixed(2)} кВт</p>
                    </div>
                    <div>
                      <span className="text-purple-700">Общая реактивная мощность:</span>
                      <p className="font-bold text-purple-600">{results.equipment.total_Q.toFixed(2)} кВАр</p>
                    </div>
                    <div>
                      <span className="text-purple-700">Общая полная мощность:</span>
                      <p className="font-bold text-purple-600">{results.equipment.total_S.toFixed(2)} кВА</p>
                    </div>
                    <div>
                      <span className="text-purple-700">Общий ток:</span>
                      <p className="font-bold text-purple-600">{results.equipment.total_I.toFixed(2)} А</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium text-purple-800">Детали по электроприёмникам:</h4>
                    {results.equipment.equipment_details.map((eq, index) => (
                      <div key={index} className="bg-white p-3 rounded text-sm">
                        <span className="font-medium">{eq.name}:</span> {eq.P_nominal} кВт → {eq.P_calculated.toFixed(2)} кВт (cos φ = {eq.cos_phi})
                      </div>
                    ))}
                  </div>
                </div>

                {/* Трансформатор */}
                <div className="bg-orange-50 p-4 rounded-lg">
                  <h3 className="text-lg font-medium text-orange-800 mb-3">Выбранный трансформатор</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-orange-700">Тип трансформатора:</span>
                      <p className="font-bold text-orange-600">{results.transformer.transformer_type}</p>
                    </div>
                    <div>
                      <span className="text-orange-700">Количество:</span>
                      <p className="font-bold text-orange-600">{results.transformer.num_transformers} шт.</p>
                    </div>
                    <div>
                      <span className="text-orange-700">Требуемая мощность:</span>
                      <p className="font-bold text-orange-600">{results.transformer.required_power.toFixed(2)} кВА</p>
                    </div>
                    <div>
                      <span className="text-orange-700">Выбранная мощность:</span>
                      <p className="font-bold text-orange-600">{results.transformer.selected_power} кВА</p>
                    </div>
                  </div>
                </div>
              </div>
              ) : activeTab === 'visualization' ? (
                <Visualization results={results} />
              ) : activeTab === 'roomplan' ? (
                <RoomPlan formData={formData} results={results} />
              ) : (
                <RoomImageGenerator formData={formData} results={results} />
              )
            ) : (
              <div className="text-center text-gray-500 py-12">
                <div className="text-6xl mb-4">⚡</div>
                <p>Введите параметры и нажмите "Рассчитать проект электроснабжения"</p>
                <p className="text-sm mt-2">Результаты появятся здесь</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
