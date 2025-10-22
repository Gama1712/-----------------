import React, { useMemo } from 'react';
import { FaLightbulb, FaPlug, FaCog } from 'react-icons/fa';

const RoomPlan = ({ formData, results }) => {
  // Используем useMemo для оптимизации вычислений
  const roomData = useMemo(() => {
    if (!formData || !results) return null;
    // Параметры помещения
    const roomWidth = formData.A; // длина
    const roomHeight = formData.B; // ширина
    const lampSpacing = parseFloat(formData.L_rel);
    
    // Количество светильников в ряду и количество рядов (ИСПРАВЛЕНО для практического применения)
    const lampsInRow = Math.ceil(roomWidth / lampSpacing);  // С округлением вверх
    const rows = Math.ceil(roomHeight / lampSpacing);       // С округлением вверх
    
    // Масштаб для отображения (максимальная ширина 400px)
    const maxWidth = 400;
    const scale = maxWidth / Math.max(roomWidth, roomHeight);
    const displayWidth = roomWidth * scale;
    const displayHeight = roomHeight * scale;
    
    // Позиции светильников
    const lampPositions = [];
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < lampsInRow; col++) {
        const x = (col * lampSpacing + lampSpacing / 2) * scale;
        const y = (row * lampSpacing + lampSpacing / 2) * scale;
        lampPositions.push({ x, y, row, col });
      }
    }

    // Позиции розеток (равномерно распределены по периметру)
    const numSockets = parseInt(formData.num_sockets);
    const socketPositions = [];
    const perimeter = 2 * (roomWidth + roomHeight);
    const socketSpacing = perimeter / numSockets;
    
    for (let i = 0; i < numSockets; i++) {
      const distance = i * socketSpacing;
      let x, y;
      
      if (distance <= roomWidth) {
        // Верхняя сторона
        x = distance * scale;
        y = 0;
      } else if (distance <= roomWidth + roomHeight) {
        // Правая сторона
        x = roomWidth * scale;
        y = (distance - roomWidth) * scale;
      } else if (distance <= 2 * roomWidth + roomHeight) {
        // Нижняя сторона
        x = (2 * roomWidth + roomHeight - distance) * scale;
        y = roomHeight * scale;
      } else {
        // Левая сторона
        x = 0;
        y = (perimeter - distance) * scale;
      }
      
      socketPositions.push({ x, y, index: i });
    }

    // Позиции электроприёмников (внутри помещения)
    const equipmentPositions = [];
    results.equipment.equipment_details.forEach((eq, index) => {
      const x = (roomWidth * 0.2 + (index % 3) * roomWidth * 0.3) * scale;
      const y = (roomHeight * 0.3 + Math.floor(index / 3) * roomHeight * 0.3) * scale;
      equipmentPositions.push({ x, y, name: eq.name, power: eq.P_calculated });
    });

    return {
      roomWidth,
      roomHeight,
      lampSpacing,
      lampsInRow,
      rows,
      scale,
      displayWidth,
      displayHeight,
      lampPositions,
      socketPositions,
      equipmentPositions,
      numSockets
    };
  }, [formData, results]);

  // Проверяем, есть ли данные
  if (!roomData) return null;

  // Деструктурируем данные для удобства
  const {
    roomWidth,
    roomHeight,
    lampSpacing,
    lampsInRow,
    rows,
    scale,
    displayWidth,
    displayHeight,
    lampPositions,
    socketPositions,
    equipmentPositions,
    numSockets
  } = roomData;

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <FaLightbulb className="text-blue-600" />
        Схема помещения
      </h3>
      
      <div className="flex flex-col lg:flex-row gap-6">
        {/* План помещения */}
        <div className="flex-1">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-center mb-4">
              <h4 className="font-semibold text-gray-700">План помещения</h4>
              <p className="text-sm text-gray-600">
                {roomWidth}м × {roomHeight}м (масштаб 1:{Math.round(1/scale)})
              </p>
            </div>
            
            <div className="relative mx-auto" style={{ width: displayWidth + 40, height: displayHeight + 40 }}>
              {/* Контур помещения */}
              <div 
                className="absolute border-2 border-gray-800 bg-white"
                style={{ 
                  left: 20, 
                  top: 20, 
                  width: displayWidth, 
                  height: displayHeight 
                }}
              >
                {/* Сетка */}
                <svg 
                  className="absolute inset-0 w-full h-full"
                  style={{ left: 0, top: 0 }}
                >
                  {/* Вертикальные линии */}
                  {Array.from({ length: lampsInRow + 1 }, (_, i) => (
                    <line
                      key={`v-${i}`}
                      x1={i * lampSpacing * scale}
                      y1={0}
                      x2={i * lampSpacing * scale}
                      y2={displayHeight}
                      stroke="#e5e7eb"
                      strokeWidth="1"
                    />
                  ))}
                  
                  {/* Горизонтальные линии */}
                  {Array.from({ length: rows + 1 }, (_, i) => (
                    <line
                      key={`h-${i}`}
                      x1={0}
                      y1={i * lampSpacing * scale}
                      x2={displayWidth}
                      y2={i * lampSpacing * scale}
                      stroke="#e5e7eb"
                      strokeWidth="1"
                    />
                  ))}
                </svg>

                {/* Светильники */}
                {lampPositions.map((lamp, index) => (
                  <div
                    key={`lamp-${index}`}
                    className="absolute w-3 h-3 bg-yellow-400 rounded-full border border-yellow-600 shadow-sm transform -translate-x-1/2 -translate-y-1/2"
                    style={{ left: lamp.x, top: lamp.y }}
                    title={`Светильник ${index + 1}`}
                  >
                    <FaLightbulb className="w-2 h-2 text-yellow-700 absolute top-0.5 left-0.5" />
                  </div>
                ))}

                {/* Розетки */}
                {socketPositions.map((socket, index) => (
                  <div
                    key={`socket-${index}`}
                    className="absolute w-2 h-2 bg-green-500 rounded-full border border-green-700 shadow-sm transform -translate-x-1/2 -translate-y-1/2"
                    style={{ left: socket.x, top: socket.y }}
                    title={`Розетка ${index + 1}`}
                  >
                    <FaPlug className="w-1.5 h-1.5 text-green-700 absolute top-0.5 left-0.5" />
                  </div>
                ))}

                {/* Электроприёмники */}
                {equipmentPositions.map((eq, index) => (
                  <div
                    key={`equipment-${index}`}
                    className="absolute w-4 h-4 bg-purple-500 rounded border border-purple-700 shadow-sm transform -translate-x-1/2 -translate-y-1/2"
                    style={{ left: eq.x, top: eq.y }}
                    title={`${eq.name}: ${eq.power.toFixed(1)} кВт`}
                  >
                    <FaCog className="w-2.5 h-2.5 text-purple-700 absolute top-0.5 left-0.5" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Легенда и информация */}
        <div className="lg:w-80 space-y-4">
          {/* Легенда */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-700 mb-3">Условные обозначения</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-400 rounded-full border border-yellow-600"></div>
                <span className="text-sm text-gray-600">Светильники ({results.lighting.num_lamps} шт.)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full border border-green-700"></div>
                <span className="text-sm text-gray-600">Розетки ({numSockets} шт.)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-purple-500 rounded border border-purple-700"></div>
                <span className="text-sm text-gray-600">Электроприёмники ({results.equipment.equipment_details.length} шт.)</span>
              </div>
            </div>
          </div>

          {/* Параметры освещения */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-3">Параметры освещения</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-700">Расстояние между лампами:</span>
                <span className="font-medium">{lampSpacing} м</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Светильников в ряду:</span>
                <span className="font-medium">{lampsInRow.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Количество рядов:</span>
                <span className="font-medium">{rows.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Общее количество:</span>
                <span className="font-medium">{results.lighting.num_lamps}</span>
              </div>
            </div>
          </div>

          {/* Аварийное освещение */}
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h4 className="font-semibold text-yellow-800 mb-3">Аварийное освещение</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-yellow-700">Количество ламп:</span>
                <span className="font-medium">{results.lighting.emergency.num_emergency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-yellow-700">Освещённость:</span>
                <span className="font-medium">{results.lighting.emergency.En_a.toFixed(1)} лк</span>
              </div>
            </div>
          </div>

          {/* Электроприёмники */}
          <div className="bg-purple-50 p-4 rounded-lg">
            <h4 className="font-semibold text-purple-800 mb-3">Электроприёмники</h4>
            <div className="space-y-1 text-sm max-h-32 overflow-y-auto">
              {results.equipment.equipment_details.map((eq, index) => (
                <div key={index} className="flex justify-between">
                  <span className="text-purple-700 truncate">{eq.name}:</span>
                  <span className="font-medium">{eq.P_calculated.toFixed(1)} кВт</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomPlan;






