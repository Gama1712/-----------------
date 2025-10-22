import React, { useState } from 'react';
import { FaImage, FaSpinner, FaDownload, FaEye } from 'react-icons/fa';

const RoomImageGenerator = ({ formData, results }) => {
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const generateRoomImage = async () => {
    if (!formData || !results) return;

    setIsGenerating(true);
    setError('');

    try {
      // Формируем промпт для Stable Diffusion
      const roomDimensions = `${formData.A}m x ${formData.B}m`;
      const lampCount = results.lighting.num_lamps;
      const socketCount = formData.num_sockets;
      const equipmentCount = results.equipment.equipment_details.length;

      const prompt = `Industrial workshop interior, ${roomDimensions} dimensions, modern LED lighting system with ${lampCount} ceiling lights, ${socketCount} electrical outlets on walls, ${equipmentCount} pieces of industrial equipment, concrete floor, white walls, high ceiling, professional lighting design, electrical installation, clean and organized workspace, realistic architectural visualization, high quality, detailed, professional photography style`;

      // Отправляем запрос к API Stable Diffusion
      const response = await fetch('https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.REACT_APP_STABILITY_API_KEY || 'YOUR_API_KEY_HERE'}`,
        },
        body: JSON.stringify({
          text_prompts: [
            {
              text: prompt,
              weight: 1
            }
          ],
          cfg_scale: 7,
          height: 1024,
          width: 1024,
          samples: 1,
          steps: 30,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.artifacts && data.artifacts.length > 0) {
        const base64Image = data.artifacts[0].base64;
        setGeneratedImage(`data:image/png;base64,${base64Image}`);
      } else {
        throw new Error('No image generated');
      }

    } catch (err) {
      console.error('Error generating image:', err);
      setError('Ошибка генерации изображения. Проверьте API ключ или попробуйте позже.');
      
      // Fallback: создаём заглушку с информацией о помещении
      setGeneratedImage(null);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `room-plan-${formData.A}x${formData.B}m.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <FaImage className="text-purple-600" />
        Генерация изображения помещения
      </h3>

      <div className="space-y-4">
        {/* Кнопка генерации */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <button
            onClick={generateRoomImage}
            disabled={isGenerating || !formData || !results}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg"
          >
            {isGenerating ? (
              <>
                <FaSpinner className="animate-spin" />
                Генерация...
              </>
            ) : (
              <>
                <FaImage />
                Сгенерировать изображение
              </>
            )}
          </button>

          {generatedImage && (
            <div className="flex gap-2">
              <button
                onClick={downloadImage}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <FaDownload />
                Скачать
              </button>
            </div>
          )}
        </div>

        {/* Информация о помещении для промпта */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-semibold text-gray-700 mb-2">Параметры для генерации:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
            <div>Размеры: {formData.A}м × {formData.B}м</div>
            <div>Светильники: {results?.lighting?.num_lamps || 0} шт.</div>
            <div>Розетки: {formData.num_sockets} шт.</div>
            <div>Оборудование: {results?.equipment?.equipment_details?.length || 0} шт.</div>
          </div>
        </div>

        {/* Ошибка */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <p className="font-medium">Ошибка генерации</p>
            <p className="text-sm">{error}</p>
            <p className="text-xs mt-2">
              Для работы с Stable Diffusion API нужен API ключ. 
              Получите его на <a href="https://platform.stability.ai/" target="_blank" rel="noopener noreferrer" className="underline">platform.stability.ai</a>
            </p>
          </div>
        )}

        {/* Сгенерированное изображение */}
        {generatedImage && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-green-700">
              <FaEye />
              <span className="font-medium">Сгенерированное изображение</span>
            </div>
            
            <div className="relative">
              <img
                src={generatedImage}
                alt="Сгенерированное изображение помещения"
                className="w-full max-w-2xl mx-auto rounded-lg shadow-lg border border-gray-200"
              />
              
              {/* Overlay с информацией */}
              <div className="absolute top-4 left-4 bg-black bg-opacity-70 text-white p-3 rounded-lg text-sm">
                <div className="font-semibold mb-1">Параметры помещения:</div>
                <div>Размер: {formData.A}м × {formData.B}м</div>
                <div>Светильники: {results.lighting.num_lamps} шт.</div>
                <div>Розетки: {formData.num_sockets} шт.</div>
              </div>
            </div>

            <div className="text-center text-sm text-gray-600">
              <p>Изображение сгенерировано с помощью Stable Diffusion</p>
              <p>Показывает концептуальное представление помещения с рассчитанным освещением</p>
            </div>
          </div>
        )}

        {/* Заглушка для демонстрации */}
        {!generatedImage && !isGenerating && !error && (
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-8 rounded-lg text-center">
            <FaImage className="text-4xl text-purple-400 mx-auto mb-4" />
            <h4 className="font-semibold text-gray-700 mb-2">Генерация реалистичного изображения</h4>
            <p className="text-gray-600 text-sm mb-4">
              Создайте визуализацию помещения с помощью ИИ на основе рассчитанных параметров освещения
            </p>
            <div className="text-xs text-gray-500">
              <p>• Промпт формируется автоматически на основе ваших данных</p>
              <p>• Учитываются размеры, количество светильников и оборудования</p>
              <p>• Генерируется профессиональное изображение помещения</p>
            </div>
          </div>
        )}

        {/* Инструкции по настройке API */}
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">Настройка API ключа</h4>
          <div className="text-sm text-blue-700 space-y-2">
            <p>1. Зарегистрируйтесь на <a href="https://platform.stability.ai/" target="_blank" rel="noopener noreferrer" className="underline font-medium">platform.stability.ai</a></p>
            <p>2. Получите API ключ в разделе API Keys</p>
            <p>3. Создайте файл <code className="bg-blue-100 px-1 rounded">.env</code> в корне проекта</p>
            <p>4. Добавьте: <code className="bg-blue-100 px-1 rounded">REACT_APP_STABILITY_API_KEY=ваш_ключ</code></p>
            <p>5. Перезапустите приложение</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomImageGenerator;
















