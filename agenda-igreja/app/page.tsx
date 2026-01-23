'use client'

import { useState, useEffect, ChangeEvent } from 'react';
import { supabase } from '../lib/supabase'; // Ajuste o caminho conforme sua pasta lib

export default function EscalaPortaria() {
  const [formData, setFormData] = useState({ obreiro1: '', obreiro2: '', data: '', obs: '' });
  const [escalas, setEscalas] = useState<any[]>([]); // Memória para a lista de escalas

  // Função para buscar as escalas no banco
  const buscarEscalas = async () => {
    const { data, error } = await supabase
      .from('escalas_portaria')
      .select('*')
      .order('data_escala', { ascending: true }); // Ordenar por data

    if (error) console.error('Erro ao buscar:', error);
    else setEscalas(data || []);
  };

  // Executa a busca assim que a página carrega
  useEffect(() => {
    buscarEscalas();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase
      .from('escalas_portaria')
      .insert([{ 
        obreiro1: formData.obreiro1, 
        obreiro2: formData.obreiro2, 
        data_escala: formData.data, 
        observacoes: formData.obs 
      }]);

    if (error) {
      console.error('Erro ao salvar:', error);
      alert(`Erro ao salvar: ${error.message}`);
    } else {
      alert("Salvo com sucesso!");
      setFormData({ obreiro1: '', obreiro2: '', data: '', obs: '' });
      buscarEscalas(); // Atualiza a lista automaticamente após salvar
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-8 bg-gray-100">
      <h1 className="text-3xl font-bold text-blue-900 mb-6">Escala de Portaria - Chama Viva</h1>

      {/* Formulário (Mesmo código anterior, mas com campos limpos após submit) */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md w-full max-w-lg mb-10">
        <div className="grid grid-cols-1 gap-4">
          <input type="text" placeholder="1º Obreiro" value={formData.obreiro1} className="border p-2 rounded" onChange={(e) => setFormData({...formData, obreiro1: e.target.value})} required />
          <input type="text" placeholder="2º Obreiro" value={formData.obreiro2} className="border p-2 rounded" onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData({...formData, obreiro2: e.target.value})} required />
          <input type="date" aria-label="Data da Escala" value={formData.data} className="border p-2 rounded" onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData({...formData, data: e.target.value})} required />
          <textarea placeholder="Observações" value={formData.obs} className="border p-2 rounded" onChange={(e) => setFormData({...formData, obs: e.target.value})} />
          <button type="submit" className="bg-blue-900 text-white py-2 rounded font-bold hover:bg-blue-800">Agendar Escala</button>
        </div>
      </form>

      {/* Tabela de Visualização */}
      <div className="w-full max-w-4xl overflow-x-auto">
        <h2 className="text-xl font-semibold mb-4 text-blue-800">Escalas Agendadas</h2>
        <table className="min-w-full bg-white rounded-lg shadow overflow-hidden">
          <thead className="bg-blue-900 text-white">
            <tr>
              <th className="px-4 py-2 text-left">Data</th>
              <th className="px-4 py-2 text-left">1º Obreiro</th>
              <th className="px-4 py-2 text-left">2º Obreiro</th>
              <th className="px-4 py-2 text-left">Obs.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {escalas.map((escala) => (
              <tr key={escala.id} className="hover:bg-gray-50">
                <td className="px-4 py-2 text-sm text-gray-700">
                   {new Date(escala.data_escala).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}
                </td>
                <td className="px-4 py-2 text-sm font-medium">{escala.obreiro1}</td>
                <td className="px-4 py-2 text-sm font-medium">{escala.obreiro2}</td>
                <td className="px-4 py-2 text-sm text-gray-500 italic">{escala.observacoes}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {escalas.length === 0 && <p className="text-center py-4 text-gray-500">Nenhuma escala cadastrada.</p>}
      </div>
    </main>
  );
}