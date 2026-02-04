import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// On définit les types pour les données de l'analyse pour plus de sécurité
interface CompetenceAnalysis {
  competences_requises_presentes?: string[];
  competences_requises_manquantes?: string[];
  competences_bonus?: string[];
}

interface ExperienceAnalysis {
  annees_experience_pertinente?: string;
  adequation_experiences_passees?: string;
}

interface AnalysisData {
  score_global?: number;
  analyse_competences?: CompetenceAnalysis;
  analyse_experience?: ExperienceAnalysis;
  points_forts?: string;
  points_faibles?: string;
  verdict?: string;
}

interface AnalysisDisplayProps {
  summaryJsonString: string;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ summaryJsonString }) => {
  let analysisData: AnalysisData | null = null;

  try {
    // Le backend stocke le résumé en tant que JSON stringifié. On le parse.
    analysisData = JSON.parse(summaryJsonString);
  } catch (error) {
    // Si le parsing échoue, c'est peut-être un ancien résumé en texte simple. On l'affiche tel quel.
    return (
      <Card>
        <CardHeader>
          <CardTitle>Résumé de l'Analyse</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">Impossible d'afficher les données structurées. Affichage du texte brut :</p>
          <pre className="mt-2 whitespace-pre-wrap text-xs bg-gray-50 p-2 rounded-md">{summaryJsonString}</pre>
        </CardContent>
      </Card>
    );
  }

  if (!analysisData) {
    return null;
  }
  
  // Fonction pour choisir la couleur du badge en fonction du verdict
  const getVerdictStyling = (verdict: string = "") => {
    const lowerVerdict = verdict.toLowerCase();
    if (lowerVerdict.includes('recommandé')) {
      return { variant: "outline", className: "bg-green-100 text-green-800 border-green-200" };
    }
    if (lowerVerdict.includes('peut être considéré')) {
      return { variant: "secondary", className: "" };
    }
    if (lowerVerdict.includes('non correspondant')) {
      return { variant: "destructive", className: "" };
    }
    return { variant: "outline", className: "" };
  };

  const verdictStyling = getVerdictStyling(analysisData.verdict);

  return (
    <div className="space-y-6 font-sans">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">Rapport d'Analyse IA</CardTitle>
              <p className="text-sm text-gray-500 pt-1">Généré par Gemini</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-500">Score Global</p>
              <p className="text-4xl font-bold text-blue-600">{analysisData.score_global ?? 'N/A'}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <h3 className="text-lg font-semibold mb-2 border-b pb-1">Verdict</h3>
            <Badge variant={verdictStyling.variant} className={`${verdictStyling.className} text-base px-3 py-1`}>
              {analysisData.verdict || 'Indéterminé'}
            </Badge>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3 border-b pb-1">Analyse des Compétences</h3>
            <div className="space-y-3">
              {analysisData.analyse_competences?.competences_requises_presentes && analysisData.analyse_competences.competences_requises_presentes.length > 0 && (
                <div>
                  <h4 className="font-medium text-green-700">Compétences Requises Présentes</h4>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {analysisData.analyse_competences.competences_requises_presentes.map((skill, i) => (
                      <Badge key={`pres-${i}`} variant="outline" className="text-green-800 border-green-300">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {analysisData.analyse_competences?.competences_requises_manquantes && analysisData.analyse_competences.competences_requises_manquantes.length > 0 && (
                <div>
                  <h4 className="font-medium text-red-700">Compétences Requises Manquantes</h4>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {analysisData.analyse_competences.competences_requises_manquantes.map((skill, i) => (
                      <Badge key={`manq-${i}`} variant="destructive">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {analysisData.analyse_competences?.competences_bonus && analysisData.analyse_competences.competences_bonus.length > 0 && (
                <div>
                  <h4 className="font-medium text-blue-700">Compétences Bonus</h4>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {analysisData.analyse_competences.competences_bonus.map((skill, i) => (
                      <Badge key={`bonus-${i}`} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold mb-2">Analyse de l'Expérience</h3>
            <p><strong>Années d'expérience pertinente :</strong> {analysisData.analyse_experience?.annees_experience_pertinente || 'Non spécifié'}</p>
            <p className="mt-1"><strong>Adéquation des expériences passées :</strong> {analysisData.analyse_experience?.adequation_experiences_passees || 'Non spécifié'}</p>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold mb-2">Points Forts</h3>
            <p className="text-gray-700">{analysisData.points_forts || 'Non spécifié'}</p>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold mb-2">Points Faibles</h3>
            <p className="text-gray-700">{analysisData.points_faibles || 'Non spécifié'}</p>
          </div>

        </CardContent>
      </Card>
    </div>
  );
};

export default AnalysisDisplay;
