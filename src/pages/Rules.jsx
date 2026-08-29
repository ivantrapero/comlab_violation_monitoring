import "../styles/Rules.css";
import { useState, useEffect, Fragment } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import { GraduationCap, UserCog, Gavel, ChevronDown, Play, X, ArrowLeft, ArrowRight, BadgeCheck, Backpack, Droplet, Coffee, Sun, Moon } from "lucide-react";

const RULE_CATEGORIES = [
  {
    title: "For Students",
    icon: <GraduationCap size={20} />,
    items: [
      "No Instructor, No Class.",
      {
        text: "School ID must be worn inside the laboratory. NO ID, NO ENTRY.",
        subItems: [
          "For students whose IDs were confiscated, they must present the violation, or offense slips from the CSU or Students Affairs Office.",
          "For students with lost IDs, they must present ID reissuance slips from the Students Affairs Office.",
          "For students who borrowed items from other departments, they must present the borrower's slips from the said departments.",
        ],
      },
      "Only students with classes on the assigned schedule are allowed to enter the laboratory. Students and/or working scholars are not allowed to loiter inside the laboratory.",
      "Upon entering the laboratory, deposit all bags and water bottles inside the shelves.",
      "Proper Decorum must be maintained inside the laboratory. Students must observe the proper dress code (i.e. no caps, earrings, etc.).",
      "Eating, drinking, chewing of bubble gums and the like are not allowed.",
      "Students under the influence of liquor are not allowed to enter the laboratory.",
      "Flash drive/s, netbooks and other music gadgets are not allowed, unless required by the instructor.",
      "Students are not allowed to charge their gadgets inside the laboratories.",
      "Viewing of websites that are not part of the curriculum is STRICTLY PROHIBITED.",
      "Students are not allowed to transfer from one computer to another unless the said unit has malfunctioned. For students who need to transfer to another unit, they must ask for clearance from the laboratory assistant.",
      "Students are allowed to sit-in only within the period allowed by the Instructor.",
      "Any technical problem or difficulty that may arise should be referred to the laboratory supervisor / assistant.",
      "Deleting and/or Changing of computer software files and set-up are not allowed.",
      "Installing software and playing computer games are strictly prohibited.",
      "Close all application programs and return the chairs to their proper places before leaving the laboratory.",
      "Students should NOT use other students' log-in account.",
      "VANDALISM (i.e. destroying laboratory property and equipment, writing on the walls and computer tables, etc.) is strictly PROHIBITED.",
      {
        text: "Students must save their projects/files five minutes before the time.",
        timer: 300,
      },
      "Students who violate and/or refuse to follow any of these rules and regulations, and any provision of the Students Manual shall be dealt with accordingly. See Disciplinary Procedures below.",
      "After every class, all units will be checked for monitoring and maintenance. The students assigned to the said unit may be liable to any damage/loss after due process.",
    ],
  },
  {
    title: "For Instructors",
    icon: <UserCog size={20} />,
    items: [
      "Only instructors with classes on the assigned schedule are allowed to enter the laboratory.",
      "The laboratory can provide vacant computers for instructors and must be used for academic purposes on a first-come, first-serve basis.",
      "The working students assigned in the computer laboratories are there to take care of the facilities inside the laboratory. They also assist instructors who are holding laboratory classes. Hence, requests that are not within the scope of the working scholar's responsibilities shall not be attended to.",
      "Instructors serve as the main implementers of these rules and regulations for the students.",
    ],
  },
];

const DISCIPLINARY_ACTIONS = [
  {
    offense: "1st Offense",
    action: "The student shall be strongly warned. In cases of drunkenness and vandalism, the student shall be sent to the SAO for appropriate action.",
  },
  {
    offense: "2nd Offense",
    action: "The student shall be sent out of the laboratory. The student must submit an apology letter to the teacher in charge and laboratory supervisor for him/her to be allowed to enter the laboratory.",
  },
  {
    offense: "3rd Offense",
    action: "The student's ID will be confiscated and endorsed to the Students Affairs Office for appropriate action.",
  },
];

// Linear slide-deck order: Disciplinary Procedures is inserted immediately
// after "For Students" (rule 21 references it directly), before any other
// category. This drives both the normal page order and presentation mode.
const PRESENTATION_SECTIONS = RULE_CATEGORIES.flatMap((cat) =>
  cat.title === "For Students"
    ? [{ type: "rules", category: cat }, { type: "disciplinary" }]
    : [{ type: "rules", category: cat }]
);

function Rules() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [openIndex, setOpenIndex] = useState(0);

  // Presentation Configuration States
  const [isPresenting, setIsPresenting] = useState(searchParams.get("present") === "true");
  const [currentSectionIdx, setCurrentSectionIdx] = useState(0); // index into PRESENTATION_SECTIONS
  const [currentItemIdx, setCurrentItemIdx] = useState(-1); // -1 = Slide Cover Card
  const [countdownSeconds, setCountdownSeconds] = useState(null);

  // Presentation theme toggle — reads/writes the same `data-theme` attribute
  // on <html> that the rest of the app uses, so it stays in sync whether you
  // toggle it here or from the main dashboard header.
  const [isLightMode, setIsLightMode] = useState(
    () => typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "light"
  );

  const toggleTheme = () => {
    const next = !isLightMode;
    setIsLightMode(next);
    document.documentElement.setAttribute("data-theme", next ? "light" : "dark");
  };

  const currentSlideSection = PRESENTATION_SECTIONS[currentSectionIdx];

  const getSectionLength = (section) =>
    section.type === "rules" ? section.category.items.length : DISCIPLINARY_ACTIONS.length;

  const getRuleIcons = () => {
    if (currentSlideSection.type !== "rules" || currentSlideSection.category.title !== "For Students") return null;
    if (currentItemIdx === 1) {
      return [
        <BadgeCheck key="id" size={38} className="pres-rule-icon" />,
      ];
    }
    if (currentItemIdx === 2) {
      return [
        <Backpack key="bag" size={38} className="pres-rule-icon" />,
        <Droplet key="water" size={38} className="pres-rule-icon" />,
        <Coffee key="food" size={38} className="pres-rule-icon" />,
      ];
    }
    return null;
  };

  const toggle = (i) => {
    setOpenIndex(openIndex === i ? -1 : i);
  };

  // Presentation Deck Stepping Logic Mechanics
  const handleNext = () => {
    const sectionLength = getSectionLength(currentSlideSection);
    if (currentItemIdx < sectionLength - 1) {
      setCurrentItemIdx((prev) => prev + 1);
    } else if (currentSectionIdx < PRESENTATION_SECTIONS.length - 1) {
      setCurrentSectionIdx((prev) => prev + 1);
      setCurrentItemIdx(-1);
    }
  };

  const handlePrev = () => {
    if (currentItemIdx > -1) {
      setCurrentItemIdx((prev) => prev - 1);
    } else if (currentSectionIdx > 0) {
      const prevIdx = currentSectionIdx - 1;
      const prevLength = getSectionLength(PRESENTATION_SECTIONS[prevIdx]);
      setCurrentSectionIdx(prevIdx);
      setCurrentItemIdx(prevLength - 1);
    }
  };

  const startPresentation = () => {
    setCurrentSectionIdx(0);
    setCurrentItemIdx(-1);
    setIsPresenting(true);
  };

  const exitPresentation = () => {
    setIsPresenting(false);

    if (searchParams.get("present") === "true") {
      navigate("/", { replace: true });
    }
  };

  useEffect(() => {
    if (searchParams.get("present") === "true") {
      startPresentation();
    }
  }, [searchParams]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isPresenting) return;
      if (e.key === "ArrowRight" || e.key === "Space") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "Escape") exitPresentation();
    };

    const previousOverflow = document.body.style.overflow;
    const previousHeight = document.body.style.height;

    if (isPresenting) {
      document.body.style.overflow = "hidden";
      document.body.style.height = "100vh";
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      document.body.style.height = previousHeight;
    };
  }, [isPresenting, currentSectionIdx, currentItemIdx]);

  useEffect(() => {
    let intervalId;
    const currentItem =
      currentSlideSection.type === "rules"
        ? currentSlideSection.category.items[currentItemIdx]
        : null;

    if (isPresenting && currentSlideSection.type === "rules" && currentItem && currentItem.timer) {
      setCountdownSeconds(currentItem.timer);
      intervalId = setInterval(() => {
        setCountdownSeconds((prev) => {
          if (prev === null || prev <= 0) {
            clearInterval(intervalId);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setCountdownSeconds(null);
    }

    return () => clearInterval(intervalId);
  }, [isPresenting, currentSectionIdx, currentItemIdx]);

  return (
    <div className="dashboard">
      <Sidebar />

      <main className="main">
        <Header searchPlaceholder="Search rules and regulations..." />

        <section className="welcome welcome-flex">
          <div>
            <h1>Computer Laboratory Rules and Regulations</h1>
            <p>Official policies governing conduct inside the Computer Laboratory.</p>
          </div>
          <button className="present-btn" onClick={startPresentation}>
            <Play size={16} fill="currentColor" /> Present Rules
          </button>
        </section>

        {/* Standard Dashboard View Layout Components */}
        <section className="rules-accordion">
          {RULE_CATEGORIES.map((cat, i) => {
            const isOpen = openIndex === i;
            return (
              <Fragment key={cat.title}>
                <div className={`rule-card ${isOpen ? "open" : ""}`}>
                  <button className="rule-card-header" onClick={() => toggle(i)}>
                    <div className="rule-card-title">
                      <span className="rule-icon">{cat.icon}</span>
                      <h2>{cat.title}</h2>
                    </div>
                    <ChevronDown size={20} className="chevron" />
                  </button>

                  <div className="rule-card-wrapper">
                    <div className="rule-card-body">
                      <ol>
                        {cat.items.map((item, idx) => {
                          const text = typeof item === "string" ? item : item.text;
                          const subItems = typeof item === "string" ? null : item.subItems;
                          return (
                            <li key={idx} style={{ "--item-index": idx }} className="animated-li">
                              <span>{text}</span>
                              {subItems && (
                                <ul className="sub-list">
                                  {subItems.map((sub, subIdx) => (
                                    <li key={subIdx}>{sub}</li>
                                  ))}
                                </ul>
                              )}
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  </div>
                </div>

                {/* Disciplinary Procedures follows directly after Students' rules,
                    since rule 21 points here explicitly. */}
                {cat.title === "For Students" && (
                  <section className="table-card disciplinary-card">
                    <div className="card-header">
                      <h2><Gavel size={18} className="gavel-icon" /> Disciplinary Procedures</h2>
                    </div>
                    <table>
                      <thead>
                        <tr>
                          <th>Offense Level</th>
                          <th>Corresponding Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DISCIPLINARY_ACTIONS.map((row) => (
                          <tr key={row.offense}>
                            <td>{row.offense}</td>
                            <td>{row.action}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                )}
              </Fragment>
            );
          })}
        </section>
      </main>

      {/* ========================================================= */}
      {/* IMMERSIVE CINEMATIC PRESENTATION STAGE DISPLAY SYSTEM     */}
      {/* ========================================================= */}
      {isPresenting && (
        <div className="presentation-overlay">
          <div className="presentation-decorators">
            <div className="tech-object gear" />
            <div className="tech-object terminal" />
            <div className="tech-object chip" />
          </div>

          <button
            type="button"
            className="pres-theme-toggle"
            onClick={toggleTheme}
            aria-label={isLightMode ? "Switch to dark mode" : "Switch to light mode"}
            title={isLightMode ? "Switch to dark mode" : "Switch to light mode"}
          >
            {isLightMode ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          <div className="pres-stage">
            {currentItemIdx === -1 ? (
              /* SECTION COVER TITLE CARD views rendering rules handles */
              <div className="pres-slide-cover animate-fade-in" key={`cover-${currentSectionIdx}`}>
                <div className="cover-icon-large">
                  {currentSlideSection.type === "rules" ? currentSlideSection.category.icon : <Gavel size={24} />}
                </div>
                <h1 className="cover-title">
                  {currentSlideSection.type === "rules" ? "Rules and Regulations" : "Laboratory Policies"}
                </h1>
                <h2 className="cover-subtitle">
                  {currentSlideSection.type === "rules" ? currentSlideSection.category.title : "Disciplinary Procedures"}
                </h2>
                <p className="cover-hint">Click next or press Right Arrow key to show slides</p>
              </div>
            ) : currentSlideSection.type === "rules" ? (
              /* RULES CARDS slides display views configuration renderer loops */
              <div className="pres-slide-content" key={`rule-${currentSectionIdx}-${currentItemIdx}`}>
                <div className="pres-rule-number">Rule #{currentItemIdx + 1}</div>
                {getRuleIcons() && (
                  <div className="pres-rule-icons">
                    {getRuleIcons()}
                  </div>
                )}
                <div className="pres-rule-text">
                  {(() => {
                    const text = typeof currentSlideSection.category.items[currentItemIdx] === "string"
                      ? currentSlideSection.category.items[currentItemIdx]
                      : currentSlideSection.category.items[currentItemIdx].text;
                    return text
                      .split(/(?<=[.!?])\s+/)
                      .map((sentence, idx) => <p key={idx}>{sentence}</p>);
                  })()}
                </div>

                {countdownSeconds !== null && (
                  <div className="pres-countdown-panel">
                    <div className="pres-countdown-title">Rule Reminder</div>
                    <div className="pres-countdown-time">
                      {String(Math.floor(countdownSeconds / 60)).padStart(2, "0")}:
                      {String(countdownSeconds % 60).padStart(2, "0")}
                    </div>
                    <div className="pres-countdown-subtext">Save your work before the deadline.</div>
                  </div>
                )}

                {typeof currentSlideSection.category.items[currentItemIdx] !== "string" &&
                  currentSlideSection.category.items[currentItemIdx].subItems && (
                    <div className="pres-sub-container">
                      <ul className="pres-sub-list">
                        {currentSlideSection.category.items[currentItemIdx].subItems.map((sub, sIdx) => (
                          <li key={sIdx} style={{ "--sub-idx": sIdx }} className="pres-sub-item">
                            {sub}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            ) : (
              /* DISCIPLINARY OFFENSES CARDS single viewport showcase deck renderer rules */
              <div className="pres-slide-content discrete-offense-slide" key={`offense-${currentItemIdx}`}>
                <div className="pres-rule-number offense-badge-highlight">
                  Consequence Matrix
                </div>
                <h1 className="pres-offense-title">
                  {DISCIPLINARY_ACTIONS[currentItemIdx].offense}
                </h1>
                <p className="pres-offense-action-text">
                  {DISCIPLINARY_ACTIONS[currentItemIdx].action}
                </p>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}

export default Rules;