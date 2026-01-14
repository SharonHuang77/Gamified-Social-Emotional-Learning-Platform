import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import useClassProgress from "../../hooks/useClassProgress";
import DialogueResultPopup from '../DialogueGame/DialogueResultPopup';
import MappingResultPopup from '../MappingGame/MappingResultPopup';
import TeacherResultPopup from '../SortingGame/TeacherResultPopup';
import styles from "./ClassProgress.module.css";
import StudentSearchBar from "./StudentSearchBar";

export default function ClassProgress() {
  const {
    units,
    students,
    studentProgress,
    loading,
    progressLoading,
    error,
    dialogueResults,
    studentFirstName,
    studentLastName,
    sortingResult,
    mappingResult,
    fetchStudentProgress,
    loadDialogueResults,
    loadSortingResults,
    loadMappingResults
  } = useClassProgress();

  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(null);
  const [search, setSearch] = useState<string>("");
  
  // Popup state management
  const [showResultPopup, setShowResultPopup] = useState(false);
  const [selectedStudentData, setSelectedStudentData] = useState<{
    studentId: string;
    studentName: string;
    gameType: 'mapping' | 'sorting' | 'dialogue';
    isPreClass: boolean;
  } | null>(null);

  // Set default selected unit
  useEffect(() => {
    if (units.length > 0 && selectedUnitId === null) {
      setSelectedUnitId(units[0].unitid);
    }
  }, [units, selectedUnitId]);

  // Fetch progress when unit or students change
  useEffect(() => {
    if (selectedUnitId && students.length > 0) {
      fetchStudentProgress(selectedUnitId, students);
    }
  }, [selectedUnitId, students, fetchStudentProgress]);

  // Determine game type by unit ID
  const getGameTypeByUnit = (unitId: number): 'mapping' | 'sorting' | 'dialogue' => {
    switch (unitId) {
      case 1:
        return 'mapping';
      case 2:
        return 'sorting';
      case 6:
        return 'dialogue';
      default:
        return 'mapping'; // Default to mapping
    }
  };

  const filtered = useMemo(
    () =>
      studentProgress.filter((s) =>
        s.name.toLowerCase().includes(search.trim().toLowerCase())
      ),
    [studentProgress, search]
  );

  if (loading) {
    return (
      <div className={styles.container}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", color: "#754024", fontSize: "18px" }}>
          Loading...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", color: "red", fontSize: "18px" }}>
          Error: {error}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* SECTION 1: Unit Select + Search (fixed height) */}
      <div className={styles.topSection}>
        <div className={styles.unitWrap}>
          <span className={styles.unitLabel}>Unit Select:</span>
          {loading ? (
            <div style={{ color: "#754024", fontSize: "18px" }}>Loading...</div>
          ) : error ? (
            <div style={{ color: "red", fontSize: "18px" }}>Error: {error}</div>
          ) : (
            <select
              value={selectedUnitId || ""}
              onChange={(e) => setSelectedUnitId(Number(e.target.value))}
              className={styles.dropdown}
            >
              {units.map((unit) => (
                <option key={unit.unitid} value={unit.unitid}>
                  Unit {unit.unitnumber}: {unit.unitname}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className={styles.searchWrap}>
          <StudentSearchBar
            value={search}
            onChange={setSearch}         // live filtering here
            onSearch={setSearch}         // Enter-to-search still works
            placeholder="Search Student"
          />
        </div>
      </div>

      {/* SECTION 2: Table (fills remaining height; body scrolls) */}
      <div className={styles.tableSection}>
        <div className={styles.headerRow}>
          <span className={styles.header}></span>
          <span className={styles.header}>Pre-Class</span>
          <span className={styles.header}>After-Class</span>
        </div>

        <div className={styles.tableBody}>
          {progressLoading ? (
            <div className={styles.empty}>Loading student progress...</div>
          ) : filtered.length === 0 ? (
            <div className={styles.empty}>No matching students.</div>
          ) : (
            filtered.map((item) => (
              <div key={item.studentId} className={styles.row}>
                <span className={styles.name}>{item.name}</span>

                <button
                  className={item.pre === "done" ? styles.doneBtn : styles.notBtn}
                  onClick={async () => {
                    if (item.pre === "done" && selectedUnitId) {
                      // Determine game type based on unit
                      const gameType = getGameTypeByUnit(selectedUnitId);
                      
                      // Set selected student data
                      setSelectedStudentData({
                        studentId: item.studentId,
                        studentName: item.name,
                        gameType,
                        isPreClass: true
                      });
                      
                      // Load pre-class results based on game type
                      if (gameType === 'dialogue') {
                        await loadDialogueResults(item.studentId, selectedUnitId, false);
                      } else if (gameType === 'sorting') {
                        await loadSortingResults(item.studentId, selectedUnitId, false);
                      } else if (gameType === 'mapping') {
                        await loadMappingResults(item.studentId, selectedUnitId, false);
                      }
                      
                      setShowResultPopup(true);
                    }
                  }}
                  disabled={item.pre !== "done"}
                  style={{
                    background: item.pre === "done" ? "#6c9747" : "#e4f1c8",
                    color: item.pre === "done" ? "#ffffff" : "#5e7c41",
                    fontSize: "16px",
                    borderRadius: "20px",
                    padding: "8px 16px",
                    border: "none",
                    cursor: item.pre === "done" ? "pointer" : "default",
                    fontFamily: "Chelsea Market, system-ui, sans-serif",
                    fontWeight: 600,
                  }}
                  aria-label={`Pre-class status for ${item.name}`}
                >
                  {item.pre === "done" ? "COMPLETED" : "NOT STARTED"}
                </button>

                <button
                  className={item.post === "done" ? styles.doneBtn : styles.notBtn}
                  onClick={async () => {
                    if (item.post === "done" && selectedUnitId) {
                      // Determine game type based on unit
                      const gameType = getGameTypeByUnit(selectedUnitId);
                      
                      // Set selected student data
                      setSelectedStudentData({
                        studentId: item.studentId,
                        studentName: item.name,
                        gameType,
                        isPreClass: false
                      });
                      
                      // Load post-class results based on game type
                      if (gameType === 'dialogue') {
                        await loadDialogueResults(item.studentId, selectedUnitId, true);
                      } else if (gameType === 'sorting') {
                        await loadSortingResults(item.studentId, selectedUnitId, true);
                      } else if (gameType === 'mapping') {
                        await loadMappingResults(item.studentId, selectedUnitId, true);
                      }
                      
                      setShowResultPopup(true);
                    }
                  }}
                  disabled={item.post !== "done"}
                  style={{
                    background: item.post === "done" ? "#6c9747" : "#e4f1c8",
                    color: item.post === "done" ? "#ffffff" : "#5e7c41",
                    fontSize: "16px",
                    borderRadius: "20px",
                    padding: "8px 16px",
                    border: "none",
                    cursor: item.post === "done" ? "pointer" : "default",
                    fontFamily: "Chelsea Market, system-ui, sans-serif",
                    fontWeight: 600,
                  }}
                  aria-label={`After-class status for ${item.name}`}
                >
                  {item.post === "done" ? "COMPLETED" : "NOT STARTED"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Result Popup Modals - Rendered via Portal to body */}
      
      {/* DialogueResultPopup */}
      {showResultPopup && selectedStudentData?.gameType === "dialogue" && createPortal(
        <DialogueResultPopup
          open={showResultPopup}
          onClose={() => setShowResultPopup(false)}
          results={dialogueResults}
          studentFirstName={studentFirstName || selectedStudentData.studentName.split(' ')[0] || "N/A"}
          studentLastName={studentLastName || selectedStudentData.studentName.split(' ').slice(1).join(' ') || ""}
          studentId={selectedStudentData.studentId}
        />,
        document.body
      )}

      {/* TeacherResultPopup */}
      {showResultPopup && selectedStudentData?.gameType === "sorting" && createPortal(
        <TeacherResultPopup
          open={showResultPopup}
          onClose={() => setShowResultPopup(false)}
          data={sortingResult}
        />,
        document.body
      )}

      {/* MappingResultPopup */}
      {showResultPopup && selectedStudentData?.gameType === "mapping" && mappingResult && createPortal(
        <MappingResultPopup
          mapData={mappingResult}
          onClose={() => setShowResultPopup(false)}
        />,
        document.body
      )}
    </div>
  );
}
