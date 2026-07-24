import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileCheck,
  Printer,
  Copy,
  Check,
  Search,
  User,
  Plane,
  Camera,
  Film,
  Calendar,
  Clock,
  Building,
  UserCheck,
  MapPin,
  Sparkles,
  FileText,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { Athlete, AppConfig } from '../types';
import { calculateAge, getAthleteCategory, formatDateBR, formatDateExtensoBR } from '../utils/age';

interface AuthorizationsModuleProps {
  athletes: Athlete[];
  config: AppConfig;
  preSelectedAthleteId?: string;
  onNavigateToAthletes?: () => void;
}

type AuthType = 'viagem' | 'imagem' | 'cinema' | 'classificacao' | 'treinador';

export const AuthorizationsModule: React.FC<AuthorizationsModuleProps> = ({
  athletes,
  config,
  preSelectedAthleteId,
  onNavigateToAthletes,
}) => {
  const [selectedAthleteId, setSelectedAthleteId] = useState<string>(() => {
    if (preSelectedAthleteId && athletes.some((a) => a.id === preSelectedAthleteId)) {
      return preSelectedAthleteId;
    }
    return athletes[0]?.id || '';
  });

  const [authType, setAuthType] = useState<AuthType>('viagem');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedBanner, setCopiedBanner] = useState(false);

  // Form Fields State
  const [guardianName, setGuardianName] = useState('');
  const [guardianRelation, setGuardianRelation] = useState('Pai/Mãe');
  const [guardianDocument, setGuardianDocument] = useState('');
  const [cityLocation, setCityLocation] = useState('');
  const [docDate, setDocDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [includeCoachSignature, setIncludeCoachSignature] = useState(false);
  const [coachName, setCoachName] = useState(config.techName || config.userName || 'Professor Responsável');

  // Specific Coach Declaration Fields
  const [coachCpf, setCoachCpf] = useState('');
  const [coachRg, setCoachRg] = useState('');
  const [trainingDays, setTrainingDays] = useState('2 (duas) vezes por semana');
  const [trainingHours, setTrainingHours] = useState('2 (duas) horas semanais');
  const [sportModality, setSportModality] = useState('Futebol / Futsal');
  const [enrollmentDate, setEnrollmentDate] = useState('');
  const [trainingShift, setTrainingShift] = useState<string>('Manhã');
  const [trainingLocation, setTrainingLocation] = useState('');

  // Specific event fields
  const [movieTitle, setMovieTitle] = useState('O Filme da Equipe');
  const [movieAgeRating, setMovieAgeRating] = useState('12 anos');
  const [establishmentName, setEstablishmentName] = useState('Cinema Shopping Center');
  const [movieTime, setMovieTime] = useState('14:00 às 16:30');

  // Filter athletes
  const filteredAthletes = useMemo(() => {
    if (!searchQuery.trim()) return athletes;
    const q = searchQuery.toLowerCase();
    return athletes.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.cpf.includes(q) ||
        a.location.toLowerCase().includes(q)
    );
  }, [athletes, searchQuery]);

  const selectedAthlete = useMemo(() => {
    return athletes.find((a) => a.id === selectedAthleteId) || athletes[0] || null;
  }, [athletes, selectedAthleteId]);

  // Sync form when selectedAthlete changes
  useEffect(() => {
    if (selectedAthlete) {
      setGuardianName(selectedAthlete.guardian1 || selectedAthlete.guardian2 || '');
      setGuardianDocument(selectedAthlete.guardian1Document || selectedAthlete.guardian2Document || '');
      setCityLocation(selectedAthlete.location || config.locations[0] || 'Campo B');
      setEnrollmentDate(selectedAthlete.entryDate || new Date().toISOString().split('T')[0]);
      setTrainingShift(selectedAthlete.shift || 'Manhã');
      setTrainingLocation(selectedAthlete.location || config.locations[0] || 'Campo B');
    }
  }, [selectedAthlete, config.locations]);

  useEffect(() => {
    if (config.techName || config.userName) {
      setCoachName(config.techName || config.userName);
    }
  }, [config.techName, config.userName]);

  const age = selectedAthlete ? calculateAge(selectedAthlete.dob) : 0;
  const category = selectedAthlete ? getAthleteCategory(selectedAthlete.dob, config.categories) : 'Geral';

  // Generate plain text version for copying
  const generateRawText = () => {
    if (!selectedAthlete) return '';
    const school = config.appName || 'Escolinha de Futebol';
    const dateFormatted = formatDateExtensoBR(docDate);
    const athleteDobBr = formatDateBR(selectedAthlete.dob);

    if (authType === 'treinador') {
      return `${school.toUpperCase()}\nDECLARAÇÃO DO TREINADOR\n\nEu, ${coachName}, inscrito(a) sob o CPF nº ${coachCpf || '______________'}, RG nº ${coachRg || '______________'}, DECLARO para os devidos fins que o(a) atleta ${selectedAthlete.name}, inscrito(a) sob o CPF nº ${selectedAthlete.cpf || '______________'}, nascido(a) em ${athleteDobBr} (${age} anos de idade), encontra-se regularmente matriculado(a) na escolinha ${school} desde a data de ${formatDateBR(enrollmentDate)}, no turno da ${trainingShift}, no núcleo ${trainingLocation || cityLocation}.\n\nPRATICA a modalidade esportiva ${sportModality}, com frequência de ${trainingDays} e carga horária de ${trainingHours}, sob a minha supervisão direta e responsabilidade técnica.\n\nDeclaro que todas as informações prestadas neste documento são verdadeiras e de minha inteira responsabilidade.\n\n${cityLocation}, ${dateFormatted}.\n\n___________________________________\n${coachName}\nTreinador Responsável • CPF: ${coachCpf || '____________'}\nEscolinha: ${school}\n\nDocumento gerado eletronicamente pelo aplicativo oficial da ${school}.`;
    }

    if (authType === 'classificacao') {
      return `${school.toUpperCase()}\nAUTORIZAÇÃO PARA EXIBIÇÃO DE FILME - CLASSIFICAÇÃO INDICATIVA\n\nEu, ${guardianName} (${guardianRelation}), portador(a) do documento CPF/RG nº ${guardianDocument || '______________'}, na qualidade de pai/mãe ou responsável legal do(a) menor ${selectedAthlete.name}, nascido(a) em ${athleteDobBr}, atualmente com ${age} anos de idade, portador(a) do CPF nº ${selectedAthlete.cpf || '______________'}, devidamente matriculado(a) na escolinha ${school},\n\nAUTORIZO o(a) referido(a) menor a assistir à exibição da obra audiovisual / filme intitulado ${movieTitle}, cuja classificação indicativa é recomendada para idades superiores à sua faixa etária atual, a ser exibido no estabelecimento ${establishmentName}, no horário das ${movieTime}.\n\nDeclaro estar ciente de que esta autorização segue as normas vigentes do Ministério da Justiça e de classificação indicativa do cinema, assumindo inteira responsabilidade por permitir o acesso do(a) menor à referida sessão.\n\n${cityLocation}, ${dateFormatted}.\n\n___________________________________\n${guardianName} (${guardianRelation})\nResponsável Legal • CPF/RG: ${guardianDocument}\n\nDocumento gerado eletronicamente pelo aplicativo oficial da ${school}.`;
    }

    if (authType === 'imagem') {
      return `${school.toUpperCase()}\nTERMO DE AUTORIZAÇÃO DE USO DE IMAGEM\n\nEu, ${guardianName} (${guardianRelation}), portador(a) do CPF/RG nº ${guardianDocument || '______________'}, responsável legal pelo(a) criança ou adolescente, ${selectedAthlete.name}, autorizo a escolinha ${school} a gravar e utilizar a imagem nas redes sociais, em mídia e depoimentos em qualquer meio de comunicação para fins didáticos, esportivos e de divulgação de atividades sem qualquer ônus e restrições.\n\nFica ainda autorizada, de livre e espontânea vontade, para os mesmos fins a cessão de direitos da veiculação, não recebendo para tanto qualquer tipo de remuneração.\n\n${cityLocation}, ${dateFormatted}.\n\n___________________________________\n${guardianName} (${guardianRelation})\nResponsável Legal • CPF/RG: ${guardianDocument}\n\nDocumento gerado eletronicamente pelo aplicativo oficial da ${school}.`;
    }

    if (authType === 'cinema') {
      return `${school.toUpperCase()}\nAUTORIZAÇÃO PARA ATIVIDADE CULTURAL - CINEMA\n\nEu, ${guardianName} (${guardianRelation}), portador(a) do documento CPF/RG nº ${guardianDocument || '______________'}, na qualidade de pai/mãe ou responsável legal do(a) menor ${selectedAthlete.name}, nascido(a) em ${athleteDobBr}, portador(a) do CPF nº ${selectedAthlete.cpf || '______________'}, devidamente inscrito(a) nas atividades da escolinha ${school},\n\nAUTORIZO o(a) referido(a) menor a participar do passeio cultural/recreativo para assistir a sessão de cinema com o grupo e comissão técnica da escolinha, compreendendo todo o deslocamento (ida e volta) e permanência nas dependências do estabelecimento cultural, sob a total e irrestrita guarda e supervisão dos profissionais responsáveis da escolinha.\n\nDeclaro estar ciente de que a atividade possui fins recreativos e de socialização entre os atletas do elenco.\n\n${cityLocation}, ${dateFormatted}.\n\n___________________________________\n${guardianName} (${guardianRelation})\nResponsável Legal • CPF/RG: ${guardianDocument}\n\nDocumento gerado eletronicamente pelo aplicativo oficial da ${school}.`;
    }

    // Viagem
    return `${school.toUpperCase()}\nAUTORIZAÇÃO DE VIAGEM PARA ATLETA\n\nEu, ${guardianName} (${guardianRelation}), portador(a) do documento CPF/RG nº ${guardianDocument || '______________'}, na qualidade de responsável legal do(a) atleta menor ${selectedAthlete.name}, nascido(a) em ${athleteDobBr}, portador(a) do CPF nº ${selectedAthlete.cpf || '______________'}, regularmente matriculado(a) no núcleo ${cityLocation || selectedAthlete.location}, na categoria ${category} da instituição ${school}, de livre e espontânea vontade, DECLARO para os devidos fins que:\n\nAUTORIZO o(a) referido(a) atleta a viajar e participar de jogos, torneios, amistosos, competições esportivas e eventos recreativos de futebol organizados, agendados ou disputados por esta instituição esportiva em âmbito municipal, intermunicipal ou interestadual, acompanhado(a) e sob a tutela e supervisão direta dos professores, comissão técnica ou diretores desta escolinha de futebol.\n\nEsta autorização é válida a partir de sua data de assinatura e terá vigência por toda a temporada de jogos do corrente ano.\n\n${cityLocation}, ${dateFormatted}.\n\n___________________________________\n${guardianName} (${guardianRelation})\nResponsável Legal • CPF/RG: ${guardianDocument}\n\nDocumento gerado eletronicamente pelo aplicativo oficial da ${school}.`;
  };

  const handleCopyText = () => {
    const text = generateRawText();
    navigator.clipboard.writeText(text);
    setCopiedBanner(true);
    setTimeout(() => setCopiedBanner(false), 3500);
  };

  const handlePrint = () => {
    window.print();
  };

  if (!athletes.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-3xl p-8 sm:p-12 text-center max-w-lg mx-auto my-8 shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 mx-auto flex items-center justify-center text-2xl font-bold mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">Nenhum Atleta Cadastrado</h3>
        <p className="text-xs text-slate-500 mb-6 leading-relaxed font-medium">
          Para gerar autorizações oficiais ligadas ao cadastro (Viagem, Uso de Imagem, Cinema e Classificação Indicativa), você precisa cadastrar pelo menos um atleta.
        </p>
        {onNavigateToAthletes && (
          <button
            onClick={onNavigateToAthletes}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>Cadastrar Primeiro Atleta</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Module Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-200 shadow-xs print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
              <FileCheck className="w-4 h-4" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Autorizações e Termos Oficiais
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Gerador de documentos vinculados diretamente ao cadastro do aluno com layout padronizado para impressão A4.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleCopyText}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all cursor-pointer shadow-xs"
            title="Copiar texto simples da autorização"
          >
            {copiedBanner ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copiedBanner ? 'Copiado!' : 'Copiar Texto'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / Gerar PDF</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Form Controls (Left) & Live A4 Document Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Controls & Athlete Picker */}
        <div className="lg:col-span-5 space-y-5 print:hidden">
          {/* Athlete Selector Card */}
          <div className="bg-white border border-gray-200 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                1. Seleção do Atleta
              </h3>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {athletes.length} cadastrados
              </span>
            </div>

            {/* Search input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nome, CPF ou núcleo..."
                className="w-full bg-slate-50 border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              />
            </div>

            {/* Athlete list selector */}
            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
              {filteredAthletes.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400 font-medium">
                  Nenhum atleta encontrado na busca.
                </div>
              ) : (
                filteredAthletes.map((a) => {
                  const isSelected = a.id === selectedAthleteId;
                  const cat = getAthleteCategory(a.dob, config.categories);
                  return (
                    <button
                      key={a.id}
                      onClick={() => setSelectedAthleteId(a.id)}
                      className={`w-full text-left p-2.5 rounded-2xl transition-all flex items-center justify-between border cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                          : 'bg-white hover:bg-slate-50 border-gray-100'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className={`font-bold text-xs truncate ${isSelected ? 'text-emerald-950' : 'text-slate-900'}`}>
                          {a.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate flex items-center gap-2 mt-0.5">
                          <span>{cat}</span>
                          <span>•</span>
                          <span>{a.location || 'Núcleo Geral'}</span>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>

            {/* Selected Athlete Summary Badge */}
            {selectedAthlete && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="font-bold text-slate-900 flex items-center justify-between">
                  <span>Atleta Selecionado:</span>
                  <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md font-mono text-[10px]">
                    {category}
                  </span>
                </div>
                <div className="text-slate-600 grid grid-cols-2 gap-2 text-[11px]">
                  <div><strong className="text-slate-800">Nasc:</strong> {formatDateBR(selectedAthlete.dob)} ({age} anos)</div>
                  <div><strong className="text-slate-800">CPF:</strong> {selectedAthlete.cpf || 'Não informado'}</div>
                  <div className="col-span-2 truncate"><strong className="text-slate-800">Responsável:</strong> {selectedAthlete.guardian1 || selectedAthlete.guardian2 || 'Não cadastrado'}</div>
                </div>
              </div>
            )}
          </div>

          {/* Authorization Type Picker */}
          <div className="bg-white border border-gray-200 rounded-3xl p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 border-b border-gray-100 pb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              2. Modelo de Autorização
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAuthType('treinador')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 col-span-1 sm:col-span-2 ${
                  authType === 'treinador'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20 font-bold'
                    : 'bg-emerald-50/70 text-emerald-900 border-emerald-200 hover:bg-emerald-100/80'
                }`}
              >
                <UserCheck className="w-4 h-4 shrink-0 text-emerald-600" />
                <div className="text-xs leading-tight">
                  <span className="font-bold block">Declaração do Treinador</span>
                  <span className="text-[10px] opacity-80 font-normal">Para projetos, bolsas, escolas e comprovações de treino</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAuthType('viagem')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  authType === 'viagem'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20 font-bold'
                    : 'bg-slate-50 text-slate-700 border-gray-200 hover:bg-slate-100'
                }`}
              >
                <Plane className="w-4 h-4 shrink-0" />
                <div className="text-xs leading-tight">Autorização de Viagem</div>
              </button>

              <button
                type="button"
                onClick={() => setAuthType('imagem')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  authType === 'imagem'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20 font-bold'
                    : 'bg-slate-50 text-slate-700 border-gray-200 hover:bg-slate-100'
                }`}
              >
                <Camera className="w-4 h-4 shrink-0" />
                <div className="text-xs leading-tight">Uso de Imagem</div>
              </button>

              <button
                type="button"
                onClick={() => setAuthType('cinema')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  authType === 'cinema'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20 font-bold'
                    : 'bg-slate-50 text-slate-700 border-gray-200 hover:bg-slate-100'
                }`}
              >
                <Film className="w-4 h-4 shrink-0" />
                <div className="text-xs leading-tight">Passeio Cultural (Cinema)</div>
              </button>

              <button
                type="button"
                onClick={() => setAuthType('classificacao')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  authType === 'classificacao'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20 font-bold'
                    : 'bg-slate-50 text-slate-700 border-gray-200 hover:bg-slate-100'
                }`}
              >
                <Film className="w-4 h-4 shrink-0" />
                <div className="text-xs leading-tight">Classificação Indicativa</div>
              </button>
            </div>
          </div>

          {/* Dynamic Editable Parameters Form */}
          <div className="bg-white border border-gray-200 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 border-b border-gray-100 pb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              3. Dados do Documento
            </h3>

            <div className="space-y-3 text-xs">
              {authType === 'treinador' ? (
                /* Specialized form controls for Coach Declaration */
                <div className="space-y-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nome do Treinador / Professor</label>
                    <input
                      type="text"
                      value={coachName}
                      onChange={(e) => setCoachName(e.target.value)}
                      placeholder="Ex: Prof. Carlos Eduardo"
                      className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">CPF do Treinador</label>
                      <input
                        type="text"
                        value={coachCpf}
                        onChange={(e) => setCoachCpf(e.target.value)}
                        placeholder="000.000.000-00"
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">RG do Treinador</label>
                      <input
                        type="text"
                        value={coachRg}
                        onChange={(e) => setCoachRg(e.target.value)}
                        placeholder="00.000.000-0"
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Modalidade Esportiva</label>
                      <input
                        type="text"
                        value={sportModality}
                        onChange={(e) => setSportModality(e.target.value)}
                        placeholder="Ex: Futebol de Campo / Futsal"
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Turno da Aula</label>
                      <select
                        value={trainingShift}
                        onChange={(e) => setTrainingShift(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      >
                        <option value="Manhã">Manhã</option>
                        <option value="Tarde">Tarde</option>
                        <option value="Noite">Noite</option>
                        <option value="Integral">Integral</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Frequência / Dias de Treino</label>
                      <input
                        type="text"
                        value={trainingDays}
                        onChange={(e) => setTrainingDays(e.target.value)}
                        placeholder="Ex: Terças e Quintas (2x por semana)"
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Carga Horária Semanal</label>
                      <input
                        type="text"
                        value={trainingHours}
                        onChange={(e) => setTrainingHours(e.target.value)}
                        placeholder="Ex: 2 (duas) horas semanais"
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Data de Inscrição na Escolinha</label>
                      <input
                        type="date"
                        value={enrollmentDate}
                        onChange={(e) => setEnrollmentDate(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Núcleo / Local das Aulas</label>
                      <input
                        type="text"
                        value={trainingLocation}
                        onChange={(e) => setTrainingLocation(e.target.value)}
                        placeholder="Ex: Núcleo Central / Campo B"
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Cidade / Local da Data</label>
                      <input
                        type="text"
                        value={cityLocation}
                        onChange={(e) => setCityLocation(e.target.value)}
                        placeholder="Ex: Fortaleza - CE"
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Data da Declaração</label>
                      <input
                        type="date"
                        value={docDate}
                        onChange={(e) => setDocDate(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                /* Standard form controls for other authorization types */
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Nome do Responsável Legal</label>
                    <input
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Ex: Maria Silva"
                      className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Parentesco / Relação</label>
                      <input
                        type="text"
                        value={guardianRelation}
                        onChange={(e) => setGuardianRelation(e.target.value)}
                        placeholder="Ex: Pai/Mãe, Irmão(a)"
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">CPF/RG do Responsável</label>
                      <input
                        type="text"
                        value={guardianDocument}
                        onChange={(e) => setGuardianDocument(e.target.value)}
                        placeholder="Documento CPF/RG"
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Local / Cidade da Data</label>
                      <input
                        type="text"
                        value={cityLocation}
                        onChange={(e) => setCityLocation(e.target.value)}
                        placeholder="Ex: Campo B"
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Data da Autorização</label>
                      <input
                        type="date"
                        value={docDate}
                        onChange={(e) => setDocDate(e.target.value)}
                        className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Specific fields for Cinema / Movie rating */}
              {(authType === 'classificacao' || authType === 'cinema') && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 mt-2">
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Detalhes da Sessão de Cinema</span>
                  </div>

                  {authType === 'classificacao' && (
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Título da Obra / Filme</label>
                      <input
                        type="text"
                        value={movieTitle}
                        onChange={(e) => setMovieTitle(e.target.value)}
                        placeholder="Nome do Filme"
                        className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Estabelecimento / Cinema</label>
                    <input
                      type="text"
                      value={establishmentName}
                      onChange={(e) => setEstablishmentName(e.target.value)}
                      placeholder="Ex: Cinesystem Shopping"
                      className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                    />
                  </div>

                  {authType === 'classificacao' && (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Horário da Sessão</label>
                        <input
                          type="text"
                          value={movieTime}
                          onChange={(e) => setMovieTime(e.target.value)}
                          placeholder="Ex: 14:00 às 16:30"
                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Classificação</label>
                        <input
                          type="text"
                          value={movieAgeRating}
                          onChange={(e) => setMovieAgeRating(e.target.value)}
                          placeholder="Ex: 12 anos"
                          className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Toggle Coach Signature */}
              <div className="pt-2 border-t border-gray-100 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="chkCoach"
                  checked={includeCoachSignature}
                  onChange={(e) => setIncludeCoachSignature(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="chkCoach" className="font-bold text-slate-700 cursor-pointer">
                  Incluir campo de assinatura do Professor/Técnico
                </label>
              </div>

              {includeCoachSignature && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nome do Professor/Técnico</label>
                  <input
                    type="text"
                    value={coachName}
                    onChange={(e) => setCoachName(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-2 font-semibold text-slate-800"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Official A4 Live Document Preview */}
        <div className="lg:col-span-7">
          {selectedAthlete ? (
            <div className="space-y-4">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between px-1 print:hidden">
                <span>Pré-visualização Oficial em Folha A4</span>
                <span className="text-emerald-700 font-mono text-[11px] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Pronto para Impressão
                </span>
              </div>

              {/* Printable Document Box matching exact PDF layout */}
              <div
                id="printable-a4-sheet"
                className="bg-white border-2 border-emerald-500 rounded-2xl p-6 sm:p-10 shadow-xl text-slate-900 font-sans leading-relaxed relative max-w-2xl mx-auto overflow-hidden transition-all"
              >
                {/* Header Logo */}
                <div className="text-center mb-3">
                  <div className="w-14 h-14 rounded-full bg-emerald-500 text-white mx-auto flex items-center justify-center text-3xl shadow-md font-bold mb-2">
                    <span>{config.logoEmoji || '⚽'}</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-wide">
                    {config.appName || 'ESCOLINHA DE FUTEBOL'}
                  </h1>
                </div>

                {/* Top Green Divider Line */}
                <hr className="border-t-2 border-emerald-500 my-4 sm:my-5" />

                {/* Document Title */}
                <div className="text-center my-6">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 uppercase tracking-wide px-4">
                    {authType === 'treinador' && 'DECLARAÇÃO DO TREINADOR'}
                    {authType === 'classificacao' && 'AUTORIZAÇÃO PARA EXIBIÇÃO DE FILME - CLASSIFICAÇÃO INDICATIVA'}
                    {authType === 'imagem' && 'TERMO DE AUTORIZAÇÃO DE USO DE IMAGEM'}
                    {authType === 'cinema' && 'AUTORIZAÇÃO PARA ATIVIDADE CULTURAL - CINEMA'}
                    {authType === 'viagem' && 'AUTORIZAÇÃO DE VIAGEM PARA ATLETA'}
                  </h2>
                </div>

                {/* Body Paragraphs */}
                <div className="space-y-4 text-xs sm:text-sm text-slate-900 font-normal leading-relaxed text-justify px-2 sm:px-6">
                  {/* DOCUMENT TYPE 0: DECLARAÇÃO DO TREINADOR */}
                  {authType === 'treinador' && (
                    <>
                      <p>
                        Eu, <strong className="font-bold">{coachName || '________________________'}</strong>, inscrito(a) sob o CPF nº <strong className="font-bold">{coachCpf || '____________________'}</strong>, RG nº <strong className="font-bold">{coachRg || '____________________'}</strong>, <strong className="font-bold">DECLARO</strong> para os devidos fins que o(a) atleta <strong className="font-bold">{selectedAthlete.name}</strong>, inscrito(a) sob o CPF nº <strong className="font-bold">{selectedAthlete.cpf || '__________________'}</strong>, nascido(a) em <strong className="font-bold">{formatDateBR(selectedAthlete.dob)}</strong> (<strong className="font-bold">{age} anos de idade</strong>), encontra-se regularmente matriculado(a) na instituição esportiva <strong className="font-bold">{config.appName || 'Escolinha de Futebol'}</strong> desde a data de <strong className="font-bold">{formatDateBR(enrollmentDate || selectedAthlete.entryDate)}</strong>, no turno da <strong className="font-bold">{trainingShift || selectedAthlete.shift || 'Manhã'}</strong>.
                      </p>
                      <p>
                        Pratica a modalidade esportiva <strong className="font-bold">{sportModality}</strong> com frequência de <strong className="font-bold">{trainingDays}</strong> e carga horária de <strong className="font-bold">{trainingHours}</strong>, realizando suas atividades esportivas no núcleo <strong className="font-bold">{trainingLocation || cityLocation || selectedAthlete.location}</strong>, sob a minha supervisão direta e responsabilidade técnica.
                      </p>
                      <p>
                        Declaro que todas as informações prestadas neste documento são verdadeiras, de minha inteira responsabilidade e que tenho consciência de que responderei por quaisquer deveres legais e administrativos pertinentes.
                      </p>
                    </>
                  )}

                  {/* DOCUMENT TYPE 1: CLASSIFICAÇÃO INDICATIVA */}
                  {authType === 'classificacao' && (
                    <>
                      <p>
                        Eu, <strong className="font-bold">{guardianName || '________________________'} ({guardianRelation})</strong>, portador(a) do documento CPF/RG nº <strong className="font-bold">{guardianDocument || '__________________________________'}</strong>, na qualidade de pai/mãe ou responsável legal do(a) menor <strong className="font-bold">{selectedAthlete.name}</strong>, nascido(a) em <strong className="font-bold">{formatDateBR(selectedAthlete.dob)}</strong>, atualmente com <strong className="font-bold">{age} anos de idade</strong>, portador(a) do CPF nº <strong className="font-bold">{selectedAthlete.cpf || '__________________'}</strong>, devidamente matriculado(a) na escolinha <strong className="font-bold">{config.appName || 'Escolinha de Futebol'}</strong>,
                      </p>
                      <p>
                        <strong className="font-bold">AUTORIZO</strong> o(a) referido(a) menor a assistir à exibição da obra audiovisual / filme intitulado <strong className="font-bold">{movieTitle || '__________________________________'}</strong>, cuja classificação indicativa é recomendada para idades superiores à sua faixa etária atual, a ser exibido no estabelecimento <strong className="font-bold">{establishmentName || '__________________________________'}</strong>, no horário das <strong className="font-bold">{movieTime || '____:____'}</strong>.
                      </p>
                      <p>
                        Declaro estar ciente de que esta autorização segue as normas vigentes do Ministério da Justiça e de classificação indicativa do cinema, assumindo inteira responsabilidade por permitir o acesso do(a) menor à referida sessão.
                      </p>
                    </>
                  )}

                  {/* DOCUMENT TYPE 2: USO DE IMAGEM */}
                  {authType === 'imagem' && (
                    <>
                      <p>
                        Eu, <strong className="font-bold">{guardianName || '________________________'} ({guardianRelation})</strong>, portador(a) do CPF/RG nº <strong className="font-bold">{guardianDocument || '__________________________________'}</strong>, responsável legal pelo(a) criança ou adolescente, <strong className="font-bold">{selectedAthlete.name}</strong>, autorizo a escolinha <strong className="font-bold">{config.appName || 'Escolinha de Futebol'}</strong> a gravar e utilizar a imagem nas redes sociais, em mídia e depoimentos em qualquer meio de comunicação para fins didáticos, esportivos e de divulgação de atividades sem qualquer ônus e restrições.
                      </p>
                      <p>
                        Fica ainda autorizada, de livre e espontânea vontade, para os mesmos fins a cessão de direitos da veiculação, não recebendo para tanto qualquer tipo de remuneração.
                      </p>
                    </>
                  )}

                  {/* DOCUMENT TYPE 3: ATIVIDADE CULTURAL - CINEMA */}
                  {authType === 'cinema' && (
                    <>
                      <p>
                        Eu, <strong className="font-bold">{guardianName || '________________________'} ({guardianRelation})</strong>, portador(a) do documento CPF/RG nº <strong className="font-bold">{guardianDocument || '__________________________________'}</strong>, na qualidade de pai/mãe ou responsável legal do(a) menor <strong className="font-bold">{selectedAthlete.name}</strong>, nascido(a) em <strong className="font-bold">{formatDateBR(selectedAthlete.dob)}</strong>, portador(a) do CPF nº <strong className="font-bold">{selectedAthlete.cpf || '__________________'}</strong>, devidamente inscrito(a) nas atividades da escolinha <strong className="font-bold">{config.appName || 'Escolinha de Futebol'}</strong>,
                      </p>
                      <p>
                        <strong className="font-bold">AUTORIZO</strong> o(a) referido(a) menor a participar do passeio cultural/recreativo para assistir a sessão de cinema com o grupo e comissão técnica da escolinha, compreendendo todo o deslocamento (ida e volta) e permanência nas dependências do estabelecimento cultural, sob a total e irrestrita guarda e supervisão dos profissionais responsáveis da escolinha.
                      </p>
                      <p>
                        Declaro estar ciente de que a atividade possui fins recreativos e de socialização entre os atletas do elenco.
                      </p>
                    </>
                  )}

                  {/* DOCUMENT TYPE 4: AUTORIZAÇÃO DE VIAGEM */}
                  {authType === 'viagem' && (
                    <>
                      <p>
                        Eu, <strong className="font-bold">{guardianName || '________________________'} ({guardianRelation})</strong>, portador(a) do documento CPF/RG nº <strong className="font-bold">{guardianDocument || '__________________________________'}</strong>, na qualidade de responsável legal do(a) atleta menor <strong className="font-bold">{selectedAthlete.name}</strong>, nascido(a) em <strong className="font-bold">{formatDateBR(selectedAthlete.dob)}</strong>, portador(a) do CPF nº <strong className="font-bold">{selectedAthlete.cpf || '__________________'}</strong>, regularmente matriculado(a) no núcleo <strong className="font-bold">{cityLocation || selectedAthlete.location || 'Geral'}</strong>, na categoria <strong className="font-bold">{category}</strong> da instituição <strong className="font-bold">{config.appName || 'Escolinha de Futebol'}</strong>, de livre e espontânea vontade, <strong className="font-bold">DECLARO</strong> para os devidos fins que:
                      </p>
                      <p>
                        <strong className="font-bold">AUTORIZO</strong> o(a) referido(a) atleta a viajar e participar de jogos, torneios, amistosos, competições esportivas e eventos recreativos de futebol organizados, agendados ou disputados por esta instituição esportiva em âmbito municipal, intermunicipal ou interestadual, acompanhado(a) e sob a tutela e supervisão direta dos professores, comissão técnica ou diretores da escolinha <strong className="font-bold">{config.appName || 'Escolinha de Futebol'}</strong>.
                      </p>
                      <p>
                        Esta autorização é válida a partir de sua data de assinatura e terá vigência por toda a temporada de jogos do corrente ano.
                      </p>
                    </>
                  )}
                </div>

                {/* Right Aligned Location and Date Line */}
                <div className="text-right italic text-xs sm:text-sm text-slate-800 my-8 sm:my-12 px-6">
                  {cityLocation || 'Campo B'}, {formatDateExtensoBR(docDate)}.
                </div>

                {/* Centered Signatures Block */}
                <div className="mt-10 sm:mt-16 mb-8 text-center space-y-8">
                  {authType === 'treinador' ? (
                    <div className="w-72 sm:w-80 mx-auto text-center border-t border-slate-900 pt-2">
                      <div className="font-bold text-xs sm:text-sm text-slate-900">
                        {coachName || 'Treinador Responsável'}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        Treinador / Professor Responsável {coachCpf ? `• CPF: ${coachCpf}` : ''}
                      </div>
                      <div className="text-[10px] text-slate-500 font-semibold mt-0.5">
                        {config.appName || 'Escolinha de Futebol'}
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Guardian Signature */}
                      <div className="w-72 sm:w-80 mx-auto text-center border-t border-slate-900 pt-2">
                        <div className="font-bold text-xs sm:text-sm text-slate-900">
                          {guardianName || '__________________________________'} ({guardianRelation})
                        </div>
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          Responsável Legal • CPF/RG: {guardianDocument || '__________________________________'}
                        </div>
                      </div>

                      {/* Coach Signature (if enabled) */}
                      {includeCoachSignature && (
                        <div className="w-72 sm:w-80 mx-auto text-center border-t border-slate-900 pt-2">
                          <div className="font-bold text-xs sm:text-sm text-slate-900">
                            {coachName || 'Professor Responsável'}
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            Técnico / Professor Responsável
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Bottom Footer Line */}
                <div className="mt-12 pt-3 border-t border-slate-200 text-center text-[10px] sm:text-xs text-slate-400 font-sans">
                  Documento gerado eletronicamente pelo aplicativo oficial da {config.appName || 'Escolinha de Futebol'}.
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-3xl p-8 text-center text-xs text-slate-500">
              Selecione um atleta na lista ao lado para gerar a autorização.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
