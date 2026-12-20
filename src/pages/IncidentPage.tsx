import { Navigate, useParams } from "react-router-dom";
import { getIncidentById } from "../data/incidents";
import { IncidentArticle } from "../components/IncidentArticle";

export function IncidentPage() {
  const { id } = useParams();
  const inc = id && getIncidentById(id);
  return inc ? <IncidentArticle inc={inc} /> : <Navigate to="/" replace />;
}
