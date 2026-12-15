import { useEffect, useState } from "react";
import "./ApplicationList.css";
import { useFormContext } from "../../context/useFormContext";

interface ApplicationSummary {
  applicationNumber: string;
  description: string;
  companyCode: string;
  provisionType: string;
  closingBalance: number | null;
  changedOn: string;
}

interface ApplicationListProps {
  onSelect: (applicationNumber: string) => void;
}

export function ApplicationList({ onSelect }: ApplicationListProps) {
  const [applications, setApplications] = useState<ApplicationSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { setLoading } = useFormContext();

  useEffect(() => {
    const controller = new AbortController();

    async function loadApplications() {
      try {
        setLoading(true);

        const { dataset } = document.querySelector("body") || {
          dataset: { url: "/", query: "appno" },
        };

        const { url, query } = dataset;

        const response = await fetch(`${url}&${query}=list`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load applications");
        }

        const data: ApplicationSummary[] = await response.json();

        setApplications(data);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadApplications();

    return () => controller.abort();
  }, []);

  if (error) {
    return <div className="application-list__error">{error}</div>;
  }

  return (
    <div className="application-list">
      <h2>Provision Management</h2>

      <p>{applications.length} applications found</p>

      <table>
        <thead>
          <tr>
            <th>Application</th>
            <th>Description</th>
            <th>Company</th>
            <th>Type</th>
            <th>Closing Balance</th>
            <th>Changed On</th>
          </tr>
        </thead>

        <tbody>
          {applications.map((app) => (
            <tr key={app.applicationNumber}>
              <td>
                <button
                  type="button"
                  onClick={() => onSelect(app.applicationNumber)}
                  className="application-list__link"
                >
                  {app.applicationNumber}
                </button>
              </td>

              <td>{app.description}</td>
              <td>{app.companyCode}</td>
              <td>{app.provisionType}</td>

              <td>{app.closingBalance?.toLocaleString() ?? "-"}</td>

              <td>{app.changedOn}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
