> Original proposal submitted 28 Oct 2026 (converted from `hri_proposal_updated.docx`). Kept for reference: the current plan is in PLAN.md and docs/03, docs/04. Instructor feedback and the changes we make are in docs/00-course-requirements.md.

## AID 466 Human--Robot Interaction (HRI) 

> Term Project Proposal

# Deictic Gesture vs. Verbal Confirmation for Spatial Context Resolution in Multi-Turn HRI  

+--------------+-----------------+-----------------+------------------+
| **Student    | > **Student     | > **Student     | > **Student      |
| name**       | > number**      | > name**        | > number**       |
+==============+=================+=================+==================+
| Deniz Güran  | > [removed]     | > Sezai Emre    | > [removed]      |
|              |                 | > Konuk         |                  |
+--------------+-----------------+-----------------+------------------+
| Nihat        | > [removed]     | > N/A           | > N/A            |
| Guliyev      |                 |                 |                  |
+--------------+-----------------+-----------------+------------------+

> **Submission date:** 28.10.2026

## Abstract

> *Write 150--250 words. State the HRI problem, the proposed system or
> interaction, the study/technical approach, the main variables or
> evaluation criteria, and the expected contribution. The abstract
> should be understandable without reading the rest of the proposal.*
>
> In situated human-robot interaction, humans frequently use ambiguous
> spatial referents (e.g., \"Tell me about *that* one\"). While current
> NLP systems can parse contextual dialogue, grounding these references
> in a shared spatial environment remains a challenge. We investigate
> how the modality of spatial referent confirmation affects interaction
> naturalness and efficiency. This project proposes a screen-based
> experimental study utilizing a ROS-simulated humanoid robot within a
> 3D environment (Gazebo/RViz). We compare two confirmation modalities:
> Verbal Confirmation (the robot explicitly names the inferred object)
> and Physical Deictic Confirmation (the simulated robot mirrors the
> user\'s focus by turning its head and pointing to the inferred object
> before answering). In a within-subjects study, participants will
> interact with the simulation using a webcam (for pose/gaze tracking)
> and microphone. We will measure interaction fluidity (task completion
> time) and subjective user experience (Godspeed questionnaire). The
> expected contribution is a set of design guidelines demonstrating that
> physical context grounding reduces cognitive load compared to purely
> verbal confirmation.

## Problem Definition and Motivation

> *Describe the real-world interaction problem and why it matters.
> Identify the users, robot, task, environment, and current limitation.
> Distinguish an HRI problem from a purely technical imple-mentation
> task. End with a clear problem statement.*

Resolving ambiguous pronouns is critical in HRI. When a user points to a
visual scene containing multiple components and asks, \"What does this
do?\", the robot must correctly infer the target and confirm its
understanding so the user trusts the subsequent explanation.

Current robotic dialogue systems typically default to verbal
confirmation (e.g., \"Do you mean the gear mechanism?\"), which adds
unnecessary conversational turns and breaks natural flow. The motivation
for this project is to determine whether substituting verbal
confirmation with an anthropomorphic deictic gesture (the robot looking
and pointing at the inferred object in the simulation) creates a more
fluent interaction.

## Research Questions and Hypotheses

> *Give one to three answerable research questions. For an experiment,
> state directional or non-directional hypotheses and explain the
> reasoning. For an algorithm/system evaluation, define testable claims
> and success criteria.*
>
> **RQ1:** How does the modality of spatial referent confirmation
> (verbal vs. physical deictic gesture) affect the user\'s perception of
> the simulated robot\'s naturalness and intelligence?
>
> **RQ2:** Does physical deictic confirmation improve the objective
> fluidity of the multi-turn dialogue compared to verbal confirmation?
>
> **H1:** Physical deictic confirmation will yield significantly higher
> scores in the Anthropomorphism and Perceived Intelligence scales of
> the Godspeed questionnaire than verbal confirmation.
>
> **H2:** Physical confirmation will result in faster overall task
> completion times by eliminating the auditory processing and response
> time required for explicit verbal confirmation.

## Related Work and Research Gap

> *Summarize what has already been done in this field. Discuss and
> compare at least three relevant peer-reviewed papers rather than
> listing them. Explain the specific gap your project addresses. Cite
> every factual claim using \\cite{key}, for example
> \[[2](#_gvelbgfjinlw)\].*

Prior research establishes that anthropomorphic cues, such as gaze
coordination and non-verbal backchanneling, significantly improve user
engagement and perceived naturalness in social robot interactions \[1\].
Furthermore, the use of deictic (pointing) gestures by robots has been
shown to successfully direct human attention and improve task
performance, even when those gestures are abstract or used in
large-scale environments \[2\]. As HRI research increasingly utilizes
simulated environments for scalable testing, platforms combining ROS
with 3D simulators (like Gazebo or VR frameworks) have proven to be
valid proxies for evaluating human behavioral responses to multimodal
robotic gestures \[3\].

However, a specific research gap remains: while much work focuses on
robots using gestures to *initiate* joint attention, there is limited
empirical comparison on using physical deictic gestures strictly as a
*confirmation backchannel* in response to human-initiated ambiguous
referents, compared directly to standard verbal confirmation.

## Proposed Methodology

### Project Type and Experimental Setting

> *Select all that apply and explain the choice.*

\[x\] On-screen/online study □ On-site study with a robot □
Algorithm/system evaluation

> □ Wizard-of-Oz (WoZ) study \[x\] Simulation □ Other: \[*specify*\]
>
> **Setting and task:** A controlled laboratory setting with a computer
> terminal running a 3D simulated environment (e.g., Gazebo). The screen
> will display a virtual table populated with 4-5 distinct objects. The
> participant will ask the simulated robot about the objects using
> ambiguous spatial language (e.g., \"Explain how *this* works\") while
> pointing their physical hand/gaze at the screen.

### Robot, Interface, and Technical Setup

> *Specify the robot type/model, sensors, actuators, software,
> interaction modalities, environment, and logging. If the model is
> undecided, describe the required capabilities. For WoZ, state exactly
> what the operator controls, what participants are told, how
> timing/consistency will be maintained, and how debriefing will occur.*
>
> **Robot/model:** A simulated ROS-enabled robot with a controllable
> head and arm (e.g., TIAGo, Fetch, or Pepper model in Gazebo).
>
> **Interaction channels:** Speech (microphone array/text-to-speech),
> simulated robot head rotation (gaze), and simulated robot arm pointing
> (deictic gesture).
>
> **Software/algorithms:** ROS 2 architecture. A webcam combined with
> MediaPipe or YOLO for human pose/gaze estimation, mapped to the
> simulated camera frame. The tf2 library will map the human\'s pointing
> vector to known 3D object coordinates in the simulation.
>
> **Autonomy level:** Partially autonomous (Wizard-of-Oz fallback for
> the vision system if pointing vectors fail to map to the 2D screen
> accurately).

### Participants and Recruitment

> *State the targeted number of participants and justify it using
> feasibility, prior comparable studies, a pilot goal, or preferably a
> power analysis. Describe the population, recruitment method,
> com-pensation (if any), inclusion/exclusion criteria, and any
> accessibility needs. Do not collect data before receiving any required
> ethics approval.*
>
> **Target sample size:** $N = 24$. Justified by an a priori power
> analysis for a within-subjects design aiming for a medium effect size
> (Cohen\'s $d = 0.5$) with $\alpha = 0.05$ and \$80\\%\$ power.
>
> **Population and recruitment:** University students recruited via
> campus channels.
>
> **Inclusion/exclusion criteria:** Must be fluent in the study language
> and have normal/corrected-to-normal vision.

### Experimental Design, Conditions, and Procedure

> *State whether the design is within-subjects, between-subjects, mixed,
> observational, or technical benchmarking. List conditions/baselines
> and provide a step-by-step procedure. Explain random-ization or
> counterbalancing, number and duration of trials, training,
> manipulation checks, and debriefing.*
>
> **Design:** Within-subjects experimental design to control for
> individual baseline preferences.
>
> **Conditions/baselines:** Verbal Confirmation (Simulated robot says
> \"You mean the \[Object Name\]?\" before proceeding).

#### Procedure: 

1.  Informed consent and introduction to the simulation setup.

2.  Familiarization phase (1-2 basic queries to calibrate webcam
    > pointing).

3.  Trial Block 1 (Condition A or B, counterbalanced). Participant asks
    > 4 spatial queries.

4.  Post-condition Godspeed questionnaire.

5.  Trial Block 2 (Alternate condition). Participant asks 4 spatial
    > queries.

6.  Post-condition Godspeed questionnaire and final debriefing.

7.  \[*Training or familiarization*\]

8.  \[*Experimental trials and condition order* \]

9.  \[*Post-condition/post-study measures and debriefing* \]

### Variables and Experimental Control

> *Operationalize every construct. Clearly distinguish manipulated
> independent variables, measured dependent variables, controlled
> variables, covariates, and possible confounds. Explain precisely how
> each controlled variable will be kept constant or balanced.*

#### Role Variable Operational defini-tion 

> **Control/manipulation method**

+-------------+-----------+----------------------+-------------------+
| Independent | > Con     | > Condition A        | > Manipulated via |
|             | firmation | > (Verbal) vs.       | > ROS dialogue    |
|             | >         | > Condition B        | > manager state   |
|             |  Modality | > (Physical)         | > machine.        |
+=============+===========+======================+===================+
| Dependent   | >         | > Scores (1-5) on    | > Measured        |
|             | Perceived | > the Godspeed       | > immediately     |
|             | > Na      | > Questionnaire      | > post-condition  |
|             | turalness |                      | > via survey.     |
|             | > &       |                      |                   |
|             | > Int     |                      |                   |
|             | elligence |                      |                   |
+-------------+-----------+----------------------+-------------------+
| Dependent   | > In      | > Task duration      | > Extracted from  |
|             | teraction | > (seconds) from     | > ROS system      |
|             | >         | > query start to     | > timestamps      |
|             |  Fluidity | > robot explanation  | > (rosbags).      |
|             |           | > start              |                   |
+-------------+-----------+----------------------+-------------------+
| Controlled  | > Object  | > Spatial            | > *Fixed          |
|             | > Layout  | > arrangement of     | > positions       |
|             |           | > objects on the     | > across all      |
|             |           | > virtual table      | > simulation      |
|             |           |                      | > instances.*     |
+-------------+-----------+----------------------+-------------------+
| Controlled  | > P       | > Simulated latency  | > *Held constant  |
|             | rocessing | > of the robot       | > (e.g., 2.0      |
|             | > Delay   | > determining the    | > seconds) via    |
|             |           | > object             | > artificial      |
|             |           |                      | > sleep           |
|             |           |                      | > function.*      |
+-------------+-----------+----------------------+-------------------+
| Confoun     | > Object  | > False positives in | > *Mitigated via  |
| d/covariate | > Re      | > pointing           | > WoZ override to |
|             | cognition | > estimation         | > ensure valid    |
|             | > Errors  |                      | > confirmation    |
|             |           |                      | > execution.*     |
+-------------+-----------+----------------------+-------------------+

### Outcome Measures and Instruments

> *Explain how outcomes will be measured. Include objective/behavioral,
> system-performance, and subjective measures where appropriate. Name
> validated questionnaires and cite their sources, for example RoSAS
> \[[1](#_bpz9nsfr9dfc)\]. Describe scales, units, timestamps, coding
> rules, and reliability checks for human-coded data. Identify one
> primary outcome to avoid selective reporting.*
>
> **Primary outcome:** Subjective ratings on the Anthropomorphism and
> Perceived Intelligence subscales of the Godspeed Questionnaire.
>
> **Secondary outcomes:** Objective interaction fluidity, measured in
> seconds.
>
> **Manipulation check:** A post-experiment interview question
> confirming the participant noticed the difference in how the robot
> acknowledged their requests.
>
> **Data collection instruments:** ROS bag files (timestamps), Godspeed
> Questionnaire (digital form).

### Analysis Plan

> *State how each research question will be answered. Name the planned
> descriptive statistics, plots, statistical tests/models, qualitative
> coding, or algorithm metrics. Address repeated measures,
> missing/excluded data, outliers, multiple comparisons, effect sizes,
> and uncertainty. For technical projects, define datasets/scenarios,
> baselines, metrics, repetitions, and failure analysis.*

RQ1 (Subjective perception) will be evaluated using a Wilcoxon
signed-rank test on the ordinal Godspeed subscale scores between
Condition A and B. RQ2 (Fluidity/Time) will be evaluated using a paired
samples t-test on the mean task completion times per user across
conditions.

## Ethics, Safety, Privacy, and Data Management

> *Describe informed consent, deception/WoZ disclosure and debriefing,
> withdrawal, risks, emergency-stop and supervision procedures, privacy,
> anonymization, access control, retention/deletion, and what may be
> shared. Explain whether ethics approval is required and state that
> data collection begins only after approval.*
>
> Participants will read and sign an informed consent document prior to
> data collection. Since the robot is simulated, physical safety risks
> are eliminated. Audio and webcam video data will be processed locally
> in real-time for pose estimation and will not be recorded. Only
> anonymized interaction timestamps and questionnaire scores will be
> retained for analysis. Ethics board approval will be secured before
> recruitment.

## Expected Contributions and Success Criteria

> *State what new knowledge, design insight, dataset, system, or
> validated technical result the project may produce. Define minimum
> success criteria. Avoid claiming that expected findings are already
> proven.*

This project will produce an empirical dataset demonstrating the
efficacy of simulated deictic gestures as a backchannel confirmation
mechanism in multi-turn dialogues. Minimum success criteria include the
successful ROS/Gazebo integration of the dialogue-to-gesture state
machine and the complete execution of the study with 24 participants.

## Feasibility, Risks, and Contingency Plans

> *Identify practical and scientific risks such as robot access,
> recruitment, ethics delay, integration failure, weak manipulation,
> sensor loss, or insufficient data. Give a realistic fallback for each
> major risk.*

+------------+-----------------+----------------+----------------------+
| **Risk**   | >               | > **Impact**   | > **M                |
|            |  **Likelihood** |                | itigation/fallback** |
+============+=================+================+======================+
| Computer   | > Medium        | > High         | > Implement a        |
| vision     |                 |                | > Wizard-of-Oz       |
| failure in |                 |                | > interface where a  |
| mapping    |                 |                | > researcher selects |
| physical   |                 |                | > the targeted       |
| pointing   |                 |                | > object via GUI or  |
| to the 2D  |                 |                | > allow the user to  |
| screen/3D  |                 |                | > use a mouse        |
| sim        |                 |                | > pointer instead of |
|            |                 |                | > a webcam gesture.  |
+------------+-----------------+----------------+----------------------+
| Simulation | > Low           | > Medium       | > Run the simulation |
| physics    |                 |                | > on a dedicated     |
| /rendering |                 |                | > high-performance   |
| lag        |                 |                | > workstation with   |
|            |                 |                | > GPU acceleration.  |
+------------+-----------------+----------------+----------------------+
| In         | > Medium        | > Low          | > Run the experiment |
| sufficient |                 |                | > during after       |
| p          |                 |                | > lecture hours for  |
| articipant |                 |                | > peer               |
| r          |                 |                | > participation.     |
| ecruitment |                 |                |                      |
+------------+-----------------+----------------+----------------------+

## Timeline and Team Responsibilities

> *Give week-by-week milestones. Assign each student a clear primary
> responsibility, but ensure all members contribute to integration,
> experimentation, analysis, and reporting.*

+----------+-----------------------------+----------------------------+
| *        | > **Milestone/deliverable** | > **Responsible            |
| *Weeks** |                             | > member(s)**              |
+==========+=============================+============================+
| *Week 1* | > Literature review and     | > **Deniz Güran:** review  |
|          | > finalized experimental    | > of deictic-gesture HRI   |
|          | > design: object set,       | > literature               |
|          | > condition scripts,        | >                          |
|          | > counterbalancing scheme,  | > **Nihat Guliyev:**       |
|          | > consent form; ethics      | > review of                |
|          | > application submitted.    | > simulation-based HRI     |
|          |                             | > studies                  |
|          |                             | >                          |
|          |                             | > **Sezai Emre Konuk:**    |
|          |                             | > review of dialogue       |
|          |                             | > grounding/confirmation;  |
|          |                             | > ethics application and   |
|          |                             | > consent form             |
+----------+-----------------------------+----------------------------+
| *Week 2* | > Initial ROS 2/Gazebo      | > **Deniz Güran:**         |
|          | > environment setup:        | > webcam + MediaPipe       |
|          | > simulated robot (e.g.,    | > pose/gaze prototype      |
|          | > TIAGo) and virtual table  | >                          |
|          | > with 5 objects at fixed   | > **Nihat Guliyev:**       |
|          | > positions; webcam         | > Gazebo world, robot      |
|          | > pose-tracking prototype;  | > model, object layout     |
|          | > speech I/O prototype.     | >                          |
|          |                             | > **Sezai Emre Konuk:**    |
|          |                             | > ASR/TTS pipeline and     |
|          |                             | > dialogue state-machine   |
|          |                             | > skeleton                 |
+----------+-----------------------------+----------------------------+
| *Week 3* | > Integration of vision     | > **Deniz Güran:**         |
|          | > (webcam to sim frame) and | > webcam-to-screen         |
|          | > spatial mapping (tf2):    | > calibration and          |
|          | > pointing ray mapped to    | > pointing-vector          |
|          | > object coordinates;       | > estimation               |
|          | > calibration routine.      | >                          |
|          |                             | > **Nihat Guliyev:** tf2   |
|          |                             | > transforms and           |
|          |                             | > ray-to-object resolution |
|          |                             | >                          |
|          |                             | > **Sezai Emre Konuk:**    |
|          |                             | > dialogue manager with    |
|          |                             | > Condition A/B logic and  |
|          |                             | > fixed 2.0 s processing   |
|          |                             | > delay                    |
+----------+-----------------------------+----------------------------+
| *Week 4* | > Robot confirmation        | > **Deniz Güran:** WoZ     |
|          | > behaviours, WoZ fallback  | > override GUI and         |
|          | > and logging; full         | > mouse-pointer fallback   |
|          | > end-to-end integration of | >                          |
|          | > all modules.              | > **Nihat Guliyev:**       |
|          |                             | > head-turn (gaze) and     |
|          |                             | > arm-pointing gesture     |
|          |                             | > controllers              |
|          |                             | >                          |
|          |                             | > **Sezai Emre Konuk:**    |
|          |                             | > rosbag timestamp logging |
|          |                             | > and digital Godspeed     |
|          |                             | > form                     |
|          |                             | >                          |
|          |                             | > *All members: end-to-end |
|          |                             | > integration testing*     |
+----------+-----------------------------+----------------------------+
| *Week 5* | > Pilot testing (3--4       | > **Deniz Güran:**         |
|          | > participants), bug fixes, | > recruitment and session  |
|          | > finalized experimenter    | > scheduling               |
|          | > script; participant       | >                          |
|          | > recruitment and           | > **Nihat Guliyev:**       |
|          | > scheduling for N = 24.    | > system fixes from pilot  |
|          |                             | > findings                 |
|          |                             | >                          |
|          |                             | > **Sezai Emre Konuk:**    |
|          |                             | > experimenter script,     |
|          |                             | > procedure and            |
|          |                             | > manipulation-check       |
|          |                             | > finalization             |
|          |                             | >                          |
|          |                             | > *All members: each runs  |
|          |                             | > at least one pilot       |
|          |                             | > session*                 |
+----------+-----------------------------+----------------------------+
| *Weeks   | > Execution of the user     | > All members equally (\~8 |
| 6--7*    | > study: 24 sessions (\~8   | > sessions each as lead)   |
|          | > per member as session     | >                          |
|          | > lead); roles rotate       | > **Deniz Güran:**         |
|          | > between experimenter, WoZ | > participant check-in and |
|          | > operator and technical    | > consent records          |
|          | > monitor.                  | >                          |
|          |                             | > **Nihat Guliyev:**       |
|          |                             | > system monitoring        |
|          |                             | > between sessions         |
|          |                             | >                          |
|          |                             | > **Sezai Emre Konuk:**    |
|          |                             | > data backup and          |
|          |                             | > anonymization after each |
|          |                             | > session                  |
+----------+-----------------------------+----------------------------+
| *Week 8* | > Data processing and       | > **Deniz Güran:**         |
|          | > statistical analysis:     | > Godspeed scoring and     |
|          | > Godspeed scoring and      | > internal-consistency     |
|          | > reliability, task-time    | > checks                   |
|          | > extraction, Wilcoxon      | >                          |
|          | > signed-rank and paired    | > **Nihat Guliyev:**       |
|          | > t-tests, effect sizes,    | > task-completion time     |
|          | > plots.                    | > extraction from rosbags  |
|          |                             | >                          |
|          |                             | > **Sezai Emre Konuk:**    |
|          |                             | > statistical tests,       |
|          |                             | > effect sizes and figures |
|          |                             | >                          |
|          |                             | > *All members:            |
|          |                             | > cross-check each other's |
|          |                             | > analysis*                |
+----------+-----------------------------+----------------------------+
| *Final   | > Drafting the final        | > **Deniz Güran:**         |
| week*    | > report, compiling the     | > introduction, related    |
|          | > demo video, and preparing | > work; presentation       |
|          | > the presentation.         | > slides                   |
|          |                             | >                          |
|          |                             | > **Nihat Guliyev:**       |
|          |                             | > system and methodology   |
|          |                             | > sections; demo video     |
|          |                             | >                          |
|          |                             | > **Sezai Emre Konuk:**    |
|          |                             | > results and discussion;  |
|          |                             | > final editing            |
|          |                             | >                          |
|          |                             | > *All members: review the |
|          |                             | > full report and present* |
+----------+-----------------------------+----------------------------+

**Primary responsibilities:** Deniz Güran leads perception (webcam
pose/gaze tracking, calibration, WoZ fallback) and participant
recruitment; Nihat Guliyev leads simulation and robot behaviour (Gazebo
world, tf2 spatial mapping, deictic gestures) and the demo video; Sezai
Emre Konuk leads the dialogue manager, data logging, ethics
documentation and statistical analysis. All members contribute equally
to integration, running study sessions, analysis cross-checks, and
report writing.

## Resources and Deliverables

> *List required hardware, software, space, datasets, questionnaires,
> and permissions. State the planned final deliverables, such as source
> code, experiment material, anonymized data, analysis scripts, demo
> video, report, and presentation.*

**Resources:** High-performance workstation capable of running ROS 2 and
Gazebo concurrently, RGB webcam, isolated lab environment.

**Deliverables:** Open-source ROS 2 packages containing the simulation
environment and interaction state machine, anonymized statistical
dataset, demo video of both conditions, and a final structured report.

## Reproducibility Checklist

> *Check the items that will be documented or submitted.*
>
> \[x\] Research questions/hypotheses fixed before the main study \[x\]
> Conditions and exclusions specified
>
> \[x\] Randomization/counterbalancing documented \[x\] Procedure and
> WoZ script documented
>
> \[x\] Measures and analysis plan specified \[x\]
> Code/configuration/version information retained
>
> \[x\] Anonymized data and materials shared when ethically and legally
> possible

## References 

\[1\] U. Maniscalco, A. Minutolo, P. Storniolo, and M. Esposito. Towards
a more anthropomorphic interaction with robots in museum settings: An
experimental study. *Robotics and Autonomous Systems*, 171:104561, 2024.
doi: 10.1016/j.robot.2023.104561.

\[2\] A. Huang, A. Ranucci, A. Stogsdill, et al. (Gestures Vaguely): The
Effects of Robots\' Use of Abstract Pointing Gestures in Large-Scale
Environments. In *Proceedings of the 2024 ACM/IEEE International
Conference on Human-Robot Interaction*, pages 293--302, 2024. doi:
10.1145/3610977.3634924.

\[3\] T. Inamura and Y. Mizuchi. SIGVerse: A Cloud-Based VR Platform for
Research on Multimodal Human-Robot Interaction. *Frontiers in Robotics
and AI*, 8, 2021. doi: 10.3389/frobt.2021.549360.
