import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const initialWorkouts = [
  { id: 1, type: 'Walking', value: '3.2 km', meta: 'Outdoor walk · 8:10 AM', icon: '↗', color: 'mint' },
  { id: 2, type: 'Yoga', value: '30 min', meta: 'Morning flow · 6:45 AM', icon: '✦', color: 'lilac' },
];

const initialMeals = [
  { id: 1, time: '8:30 AM', name: 'Greek yogurt with berries', calories: 280, tag: 'Breakfast' },
  { id: 2, time: '1:15 PM', name: 'Avocado chicken salad', calories: 510, tag: 'Lunch' },
  { id: 3, time: '4:30 PM', name: 'Apple & almond butter', calories: 190, tag: 'Snack' },
];

const workoutTypes = ['Walking', 'Running', 'Gym', 'Yoga', 'Hiking'];
const mealSlots = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const mindTypes = ['Meditation', 'Reading', 'Journaling', 'Creative hobby', 'Time outdoors', 'Social connection'];
const initialMindActivities = [
  { id: 1, type: 'Meditation', name: 'Morning breathing', meta: '10 min · 7:15 AM', icon: '✦', color: 'lilac' },
  { id: 2, type: 'Reading', name: 'A few pages before bed', meta: '20 min · 9:30 PM', icon: '▤', color: 'mint' },
];
const initialMindPlan = [
  { id: 1, type: 'Meditation', target: '10 min', status: 'planned' },
  { id: 2, type: 'Art', target: 'Make something', status: 'planned' },
  { id: 3, type: 'Gardening', target: 'Tend to plants', status: 'planned' },
];
const today = new Date();
const STORAGE_KEY = 'nourish-local-state-v1';

function loadSavedState() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatLongDate(date) {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function formatShortDate(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function startOfWeek(date) {
  const weekStart = new Date(date);
  const dayOffset = (weekStart.getDay() + 6) % 7;
  weekStart.setDate(weekStart.getDate() - dayOffset);
  weekStart.setHours(0, 0, 0, 0);
  return weekStart;
}
const initialPlan = [
  { day: 'Monday', date: '29', workout: { type: 'Gym', time: '6:30 AM', value: '45 min', status: 'planned' }, meals: { Breakfast: 'Overnight oats', Lunch: 'Chicken rice bowl', Dinner: '', Snack: '' }, mealStatus: { Breakfast: 'planned', Lunch: 'planned', Dinner: 'planned', Snack: 'planned' } },
  { day: 'Tuesday', date: '30', workout: { type: 'Walking', time: '7:00 AM', value: '3 km', status: 'planned' }, meals: { Breakfast: '', Lunch: '', Dinner: 'Vegetable pasta', Snack: '' }, mealStatus: { Breakfast: 'planned', Lunch: 'planned', Dinner: 'planned', Snack: 'planned' } },
  { day: 'Wednesday', date: '31', workout: null, meals: { Breakfast: '', Lunch: '', Dinner: '', Snack: '' }, mealStatus: { Breakfast: 'planned', Lunch: 'planned', Dinner: 'planned', Snack: 'planned' } },
  { day: 'Thursday', date: '1', workout: { type: 'Yoga', time: '6:45 AM', value: '30 min', status: 'planned' }, meals: { Breakfast: 'Greek yogurt & berries', Lunch: '', Dinner: '', Snack: '' }, mealStatus: { Breakfast: 'planned', Lunch: 'planned', Dinner: 'planned', Snack: 'planned' } },
  { day: 'Friday', date: '2', workout: null, meals: { Breakfast: '', Lunch: 'Avocado chicken salad', Dinner: '', Snack: '' }, mealStatus: { Breakfast: 'planned', Lunch: 'planned', Dinner: 'planned', Snack: 'planned' } },
  { day: 'Saturday', date: '3', workout: { type: 'Hiking', time: '8:00 AM', value: '90 min', status: 'planned' }, meals: { Breakfast: '', Lunch: '', Dinner: '', Snack: '' }, mealStatus: { Breakfast: 'planned', Lunch: 'planned', Dinner: 'planned', Snack: 'planned' } },
  { day: 'Sunday', date: '4', workout: null, meals: { Breakfast: '', Lunch: '', Dinner: '', Snack: '' }, mealStatus: { Breakfast: 'planned', Lunch: 'planned', Dinner: 'planned', Snack: 'planned' } },
];

function Icon({ children }) {
  return <span className="icon" aria-hidden="true">{children}</span>;
}

function App() {
  const [activeTab, setActiveTab] = useState('Focus');
  const savedState = useMemo(() => loadSavedState(), []);
  const [showWorkout, setShowWorkout] = useState(false);
  const [showMeal, setShowMeal] = useState(false);
  const [showPlanWorkout, setShowPlanWorkout] = useState(false);
  const [showMind, setShowMind] = useState(false);
  const [actualPlanDayIndex, setActualPlanDayIndex] = useState(null);
  const [actualPlanMeal, setActualPlanMeal] = useState(null);
  const [workouts, setWorkouts] = useState(() => savedState.workouts || initialWorkouts);
  const [meals, setMeals] = useState(() => savedState.meals || initialMeals);
  const [workoutType, setWorkoutType] = useState('Walking');
  const [workoutAmount, setWorkoutAmount] = useState('');
  const [workoutTime, setWorkoutTime] = useState('');
  const [mealTime, setMealTime] = useState('');
  const [mealName, setMealName] = useState('');
  const [mealCalories, setMealCalories] = useState('');
  const [steps, setSteps] = useState(() => savedState.steps ?? 6842);
  const [weeklyPlan, setWeeklyPlan] = useState(() => savedState.weeklyPlan || initialPlan);
  const [planDayIndex, setPlanDayIndex] = useState(0);
  const [planWorkoutType, setPlanWorkoutType] = useState('Walking');
  const [planWorkoutTime, setPlanWorkoutTime] = useState('');
  const [planWorkoutAmount, setPlanWorkoutAmount] = useState('');
  const [mindActivities, setMindActivities] = useState(() => savedState.mindActivities || initialMindActivities);
  const [mindPlan, setMindPlan] = useState(() => savedState.mindPlan || initialMindPlan);
  const [mindType, setMindType] = useState('Meditation');
  const [mindName, setMindName] = useState('');
  const [mindDuration, setMindDuration] = useState('');
  const [calendarMonth, setCalendarMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(dateKey(today));

  const totalCalories = useMemo(() => meals.reduce((total, meal) => total + meal.calories, 0), [meals]);
  const planWeekStart = useMemo(() => startOfWeek(today), []);
  const plannedCalendar = useMemo(() => weeklyPlan.reduce((entries, day, index) => {
    const planDate = new Date(planWeekStart);
    planDate.setDate(planDate.getDate() + index);
    entries[dateKey(planDate)] = day;
    return entries;
  }, {}), [planWeekStart, weeklyPlan]);
  const calendarCells = useMemo(() => {
    const firstDay = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay();
    const dayCount = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
    return [...Array(firstDay).fill(null), ...Array.from({ length: dayCount }, (_, index) => new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), index + 1))];
  }, [calendarMonth]);
  const selectedDateObject = new Date(`${selectedDate}T00:00:00`);
  const selectedPlan = plannedCalendar[selectedDate];

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ workouts, meals, steps, weeklyPlan, mindActivities, mindPlan }));
  }, [workouts, meals, steps, weeklyPlan, mindActivities, mindPlan]);

  function addWorkout(event) {
    event.preventDefault();
    const isDistance = workoutType === 'Walking' || workoutType === 'Running';
    const amount = isDistance ? `${workoutAmount || 0} km` : `${workoutTime || 0} min`;
    const actualWorkoutId = Date.now();
    setWorkouts([{ id: actualWorkoutId, type: workoutType, value: amount, meta: actualPlanDayIndex === null ? 'Added just now' : 'Logged from weekly plan', icon: isDistance ? '↗' : '✦', color: workoutType === 'Yoga' ? 'lilac' : 'mint' }, ...workouts]);
    if (actualPlanDayIndex !== null) {
      setWeeklyPlan((currentPlan) => currentPlan.map((day, index) => index === actualPlanDayIndex ? { ...day, workout: { ...day.workout, status: 'different', actualId: actualWorkoutId } } : day));
    }
    setWorkoutAmount(''); setWorkoutTime(''); setActualPlanDayIndex(null); setShowWorkout(false);
  }

  function addMeal(event) {
    event.preventDefault();
    const actualMealId = Date.now();
    setMeals([{ id: actualMealId, time: mealTime || 'Now', name: mealName || 'Untitled meal', calories: Number(mealCalories) || 0, tag: actualPlanMeal ? `${weeklyPlan[actualPlanMeal.dayIndex].day} · ${actualPlanMeal.slot}` : 'Meal' }, ...meals]);
    if (actualPlanMeal) {
      setWeeklyPlan((currentPlan) => currentPlan.map((day, index) => index === actualPlanMeal.dayIndex ? { ...day, mealStatus: { ...day.mealStatus, [actualPlanMeal.slot]: 'different' }, mealActualIds: { ...day.mealActualIds, [actualPlanMeal.slot]: actualMealId } } : day));
    }
    setMealTime(''); setMealName(''); setMealCalories(''); setActualPlanMeal(null); setShowMeal(false);
  }

  function addMindActivity(event) {
    event.preventDefault();
    setMindActivities([{ id: Date.now(), type: mindType, name: mindName || mindType, meta: `${mindDuration || 0} min · Added just now`, icon: mindType === 'Meditation' ? '✦' : '◌', color: mindType === 'Meditation' ? 'lilac' : 'mint' }, ...mindActivities]);
    setMindName(''); setMindDuration(''); setShowMind(false);
  }

  function completeMindPlan(activityId) {
    const plannedActivity = mindPlan.find((activity) => activity.id === activityId);
    if (!plannedActivity || plannedActivity.status === 'completed') return;
    setMindActivities((currentActivities) => [{ id: Date.now(), type: plannedActivity.type, name: plannedActivity.type, meta: `${plannedActivity.target} · Planned this week`, icon: '✦', color: 'lilac' }, ...currentActivities]);
    setMindPlan((currentPlan) => currentPlan.map((activity) => activity.id === activityId ? { ...activity, status: 'completed' } : activity));
  }

  function updatePlannedMeal(dayIndex, slot, value) {
    setWeeklyPlan((currentPlan) => currentPlan.map((day, index) => index === dayIndex ? { ...day, meals: { ...day.meals, [slot]: value }, mealStatus: { ...day.mealStatus, [slot]: value ? (day.mealStatus[slot] === 'completed' || day.mealStatus[slot] === 'different' ? day.mealStatus[slot] : 'planned') : 'planned' } } : day));
  }

  function markWorkoutComplete(dayIndex) {
    const plannedWorkout = weeklyPlan[dayIndex].workout;
    if (!plannedWorkout || plannedWorkout.actualId) return;
    const actualWorkoutId = Date.now();
    setWorkouts((currentWorkouts) => [{ id: actualWorkoutId, type: plannedWorkout.type, value: plannedWorkout.value, meta: `Planned · ${weeklyPlan[dayIndex].day} · ${plannedWorkout.time}`, icon: '↗', color: plannedWorkout.type === 'Yoga' ? 'lilac' : 'mint' }, ...currentWorkouts]);
    setWeeklyPlan((currentPlan) => currentPlan.map((day, index) => index === dayIndex ? { ...day, workout: { ...day.workout, status: 'completed', actualId: actualWorkoutId } } : day));
  }

  function skipWorkout(dayIndex) {
    setWeeklyPlan((currentPlan) => currentPlan.map((day, index) => index === dayIndex ? { ...day, workout: day.workout ? { ...day.workout, status: 'skipped' } : day.workout } : day));
  }

  function logDifferentWorkout(dayIndex) {
    const plannedWorkout = weeklyPlan[dayIndex].workout;
    setActualPlanDayIndex(dayIndex);
    setWorkoutType(plannedWorkout?.type || 'Walking');
    setWorkoutAmount(plannedWorkout?.value && plannedWorkout.value.includes('km') ? parseFloat(plannedWorkout.value) : '');
    setWorkoutTime(plannedWorkout?.value && plannedWorkout.value.includes('min') ? parseFloat(plannedWorkout.value) : '');
    setShowWorkout(true);
  }

  function markMealComplete(dayIndex, slot) {
    const day = weeklyPlan[dayIndex];
    const mealName = day.meals[slot];
    if (!mealName || day.mealActualIds?.[slot]) return;
    const actualMealId = Date.now();
    setMeals((currentMeals) => [{ id: actualMealId, time: slot, name: mealName, calories: 0, tag: `${day.day} · ${slot}` }, ...currentMeals]);
    setWeeklyPlan((currentPlan) => currentPlan.map((currentDay, index) => index === dayIndex ? { ...currentDay, mealStatus: { ...currentDay.mealStatus, [slot]: 'completed' }, mealActualIds: { ...currentDay.mealActualIds, [slot]: actualMealId } } : currentDay));
  }

  function skipMeal(dayIndex, slot) {
    setWeeklyPlan((currentPlan) => currentPlan.map((day, index) => index === dayIndex ? { ...day, mealStatus: { ...day.mealStatus, [slot]: 'skipped' } } : day));
  }

  function logDifferentMeal(dayIndex, slot) {
    setActualPlanMeal({ dayIndex, slot });
    setMealTime(''); setMealName(''); setMealCalories(''); setShowMeal(true);
  }

  function addPlannedWorkout(event) {
    event.preventDefault();
    const isDistance = planWorkoutType === 'Walking' || planWorkoutType === 'Running';
    const value = isDistance ? `${planWorkoutAmount || 0} km` : `${planWorkoutAmount || 0} min`;
    setWeeklyPlan((currentPlan) => currentPlan.map((day, index) => index === Number(planDayIndex) ? { ...day, workout: { type: planWorkoutType, time: planWorkoutTime || 'Flexible time', value, status: 'planned' } } : day));
    setPlanWorkoutTime(''); setPlanWorkoutAmount(''); setShowPlanWorkout(false);
  }

  function copyMondayToWeek() {
    setWeeklyPlan((currentPlan) => currentPlan.map((day, index) => index === 0 ? day : { ...day, workout: currentPlan[0].workout ? { ...currentPlan[0].workout, status: 'planned', actualId: undefined } : null, meals: { ...currentPlan[0].meals }, mealStatus: { Breakfast: 'planned', Lunch: 'planned', Dinner: 'planned', Snack: 'planned' }, mealActualIds: {} }));
  }

  function clearPlan() {
    setWeeklyPlan(initialPlan.map((day) => ({ ...day, workout: null, meals: { Breakfast: '', Lunch: '', Dinner: '', Snack: '' }, mealStatus: { Breakfast: 'planned', Lunch: 'planned', Dinner: 'planned', Snack: 'planned' }, mealActualIds: {} })));
  }

  function getCalendarStatus(date) {
    const plan = plannedCalendar[dateKey(date)];
    if (!plan) return 'unplanned';
    const plannedMeals = Object.entries(plan.meals).filter(([, meal]) => meal);
    const totalItems = plannedMeals.length + (plan.workout ? 1 : 0);
    if (totalItems === 0) return 'unplanned';
    if (dateKey(date) > dateKey(today)) return 'future';
    const completedItems = plannedMeals.filter(([slot]) => plan.mealStatus?.[slot] === 'completed').length + (plan.workout?.status === 'completed' ? 1 : 0);
    if (completedItems === totalItems) return 'good';
    if (completedItems === 0) return 'missed';
    return 'partial';
  }

  function moveCalendarMonth(offset) {
    setCalendarMonth((currentMonth) => new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1));
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">n</span><span>nourish</span></div>
        <div className="profile"><div className="avatar">S</div><div><strong>Sarika</strong><span>Personal space</span></div><span className="chevron">⌄</span></div>
        <nav className="side-nav" aria-label="Main navigation">
          {['Focus', 'Body', 'Mind', 'Plan', 'Heart'].map((item) => <button key={item} className={activeTab === item ? 'nav-item active' : 'nav-item'} onClick={() => setActiveTab(item)}><Icon>{item === 'Focus' ? '⌂' : item === 'Body' ? '↗' : item === 'Mind' ? '✦' : item === 'Plan' ? '✎' : '◒'}</Icon>{item}</button>)}
        </nav>
        <div className="sidebar-bottom"><button className="nav-item"><Icon>⚙</Icon>Settings</button><div className="help-card"><span className="sparkle">✦</span><strong>Small steps,<br />big days.</strong><span>Keep showing up for yourself.</span></div></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="mobile-brand"><span className="brand-mark">n</span> nourish</div><div className="date-picker"><button>‹</button><span>Thursday, December 27</span><button>›</button></div><div className="top-actions"><button className="circle-btn">?</button><div className="avatar small">S</div></div></header>

        <div className="page-content">
          <section className="greeting-row"><div><p className="eyebrow">YOUR DAY AT A GLANCE</p><h1>Good morning, Sarika <span>✦</span></h1><p className="subtle">A little progress is still progress.</p></div><div className="streak"><span className="flame">♨</span><div><strong>4 day streak</strong><small>Best: 12 days</small></div></div></section>

          {activeTab === 'OverviewLegacy' && <>
            <section className="metric-grid">
              <div className="metric-card steps-card"><div className="card-heading"><span>Daily steps</span><span className="muted-label">GOAL 8,000</span></div><div className="metric-value">{steps.toLocaleString()} <small>steps</small></div><div className="progress-track"><span style={{ width: `${Math.min(100, steps / 80)}%` }} /></div><div className="card-foot"><span>{Math.round((steps / 8000) * 100)}% of daily goal</span><button onClick={() => setSteps(steps >= 8000 ? 0 : 8000)}>{steps >= 8000 ? 'Reset' : 'Mark complete'}</button></div></div>
              <div className="metric-card calories-card"><div className="card-heading"><span>Calories eaten</span><span className="muted-label">GOAL 2,000</span></div><div className="metric-value">{totalCalories.toLocaleString()} <small>kcal</small></div><div className="progress-track calorie-track"><span style={{ width: `${Math.min(100, totalCalories / 20)}%` }} /></div><div className="card-foot"><span>{Math.max(0, 2000 - totalCalories).toLocaleString()} kcal remaining</span><span className="good-dot">● On track</span></div></div>
            </section>

            <section className="quick-actions"><button className="primary-btn" onClick={() => setShowWorkout(true)}><span>+</span> Add workout</button><button className="secondary-btn" onClick={() => setShowMeal(true)}><span>+</span> Log food</button></section>

            <div className="content-grid"><section className="panel"><div className="panel-header"><div><p className="eyebrow">TODAY'S MOVEMENT</p><h2>Workouts</h2></div><button className="text-btn" onClick={() => setActiveTab('Movement')}>See all <span>→</span></button></div><div className="activity-list">{workouts.slice(0, 3).map((workout) => <div className="activity-row" key={workout.id}><div className={`activity-icon ${workout.color}`}>{workout.icon}</div><div className="activity-info"><strong>{workout.type}</strong><span>{workout.meta}</span></div><strong className="activity-value">{workout.value}</strong></div>)}</div>{workouts.length === 0 && <div className="empty-state">No workouts yet. Add one to get moving.</div>}</section>
              <section className="panel"><div className="panel-header"><div><p className="eyebrow">TODAY'S FUEL</p><h2>Food log</h2></div><button className="text-btn" onClick={() => setActiveTab('Food log')}>See all <span>→</span></button></div><div className="meal-list">{meals.slice(0, 3).map((meal) => <div className="meal-row" key={meal.id}><div className="meal-time">{meal.time}</div><div className="meal-info"><strong>{meal.name}</strong><span>{meal.tag}</span></div><strong className="meal-calories">{meal.calories} <small>kcal</small></strong></div>)}</div>{meals.length === 0 && <div className="empty-state">No meals logged yet. Add what you ate today.</div>}</section></div>
          </>}

          {activeTab === 'Focus' && <>
            <section className="overview-date"><p className="eyebrow">TODAY</p><h2>{formatLongDate(today)}</h2></section>
            <section className="metric-grid overview-metrics">
              <div className="metric-card steps-card"><div className="card-heading"><span>Steps</span><span className="muted-label">GOAL 8,000</span></div><div className="metric-value">{steps.toLocaleString()} <small>steps</small></div><div className="progress-track"><span style={{ width: `${Math.min(100, steps / 80)}%` }} /></div><div className="card-foot"><span>{Math.round((steps / 8000) * 100)}% of daily goal</span><button onClick={() => setSteps(steps >= 8000 ? 0 : 8000)}>{steps >= 8000 ? 'Reset' : 'Mark complete'}</button></div></div>
              <div className="metric-card calories-card"><div className="card-heading"><span>Calories</span><span className="muted-label">GOAL 2,000</span></div><div className="metric-value">{totalCalories.toLocaleString()} <small>kcal</small></div><div className="progress-track calorie-track"><span style={{ width: `${Math.min(100, totalCalories / 20)}%` }} /></div><div className="card-foot"><span>{Math.max(0, 2000 - totalCalories).toLocaleString()} kcal remaining</span><span className="good-dot">● On track</span></div></div>
            </section>
            <section className="calendar-panel panel"><div className="calendar-header"><div><p className="eyebrow">MONTH VIEW</p><h2>{calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2></div><div className="calendar-nav"><button onClick={() => moveCalendarMonth(-1)} aria-label="Previous month">‹</button><button onClick={() => { setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setSelectedDate(dateKey(today)); }}>Today</button><button onClick={() => moveCalendarMonth(1)} aria-label="Next month">›</button></div></div><div className="calendar-legend"><span><i className="legend-dot good" />All done</span><span><i className="legend-dot partial" />Partial</span><span><i className="legend-dot missed" />Missed</span><span><i className="legend-dot future" />Planned</span><span><i className="legend-dot unplanned" />Unplanned</span></div><div className="calendar-grid calendar-weekdays">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span key={day}>{day}</span>)}</div><div className="calendar-grid calendar-days">{calendarCells.map((date, index) => date ? <button key={dateKey(date)} className={`calendar-day ${getCalendarStatus(date)} ${selectedDate === dateKey(date) ? 'selected' : ''}`} onClick={() => setSelectedDate(dateKey(date))}><span>{date.getDate()}</span>{dateKey(date) === dateKey(today) && <small>Today</small>}</button> : <span className="calendar-day empty" key={`empty-${index}`} />)}</div></section>
            <section className="day-detail panel"><div className="panel-header"><div><p className="eyebrow">DAY DETAILS</p><h2>{formatLongDate(selectedDateObject)}</h2></div><span className={`day-status-badge ${getCalendarStatus(selectedDateObject)}`}>{getCalendarStatus(selectedDateObject)}</span></div>{selectedPlan ? <div className="day-detail-grid"><div><span className="section-label">WORKOUT</span>{selectedPlan.workout ? <div className="detail-item"><strong>{selectedPlan.workout.type}</strong><span>{selectedPlan.workout.time} · {selectedPlan.workout.value}</span><em className={`plan-status ${selectedPlan.workout.status}`}>{selectedPlan.workout.status}</em></div> : <p className="detail-empty">No workout planned.</p>}</div><div><span className="section-label">MEALS</span>{Object.entries(selectedPlan.meals).filter(([, meal]) => meal).map(([slot, meal]) => <div className="detail-item" key={slot}><strong>{slot}</strong><span>{meal}</span><em className={`plan-status ${selectedPlan.mealStatus?.[slot] || 'planned'}`}>{selectedPlan.mealStatus?.[slot] || 'planned'}</em></div>)}{!Object.values(selectedPlan.meals).some(Boolean) && <p className="detail-empty">No meals planned.</p>}</div></div> : <div className="empty-day"><span>○</span><p>Nothing planned or logged for this day.</p></div>}</section>
          </>}
          {activeTab === 'Mind' && <section className="mind-screen"><div className="nourish-heading"><p className="eyebrow">MENTAL WELLBEING</p><h1>Nourish Mind</h1><p className="subtle">Make space for the things that help you feel like yourself.</p></div><section className="mind-summary"><div><strong>{mindActivities.length}</strong><span>mindful activities logged</span></div><div><strong>3</strong><span>focus areas this week</span></div><button className="primary-btn compact" onClick={() => setShowMind(true)}>+ Add activity</button></section><section className="panel"><div className="panel-header"><div><p className="eyebrow">TODAY'S MIND</p><h2>Mindful moments</h2></div></div><div className="activity-list expanded">{mindActivities.map((activity) => <div className="activity-row" key={activity.id}><div className={`activity-icon ${activity.color}`}>{activity.icon}</div><div className="activity-info"><strong>{activity.name}</strong><span>{activity.type} · {activity.meta}</span></div><strong className="activity-value">Done</strong></div>)}</div>{mindActivities.length === 0 && <div className="empty-state">No mind activities yet. Add something that nourishes you.</div>}</section></section>}
          {activeTab === 'Plan' && <>
            <section className="planner-hero"><div><p className="eyebrow">WEEKLY PLANNER</p><h2>Make the week easier</h2><p className="subtle">Add a loose plan now, then turn it into your actual logs as you go.</p></div><div className="planner-actions"><button className="secondary-btn" onClick={copyMondayToWeek}>↗ Copy Monday</button><button className="text-btn" onClick={clearPlan}>Clear week</button></div></section>
            <section className="planner-summary"><div><strong>{weeklyPlan.filter((day) => day.workout || Object.values(day.meals).some(Boolean)).length} of 7</strong><span>days planned</span></div><div className="summary-line"><span style={{ width: `${(weeklyPlan.filter((day) => day.workout || Object.values(day.meals).some(Boolean)).length / 7) * 100}%` }} /></div><span className="summary-note">Planning is flexible — edit anytime.</span></section>
            <section className="planner-grid">{weeklyPlan.map((day, dayIndex) => <article className="planner-day" key={day.day}><div className="planner-day-header"><div><span className="planner-day-name">{day.day}</span><span className="planner-date">Dec {day.date}</span></div>{day.workout || Object.values(day.meals).some(Boolean) ? <span className="planned-dot">●</span> : null}</div><div className="planned-workout-section"><span className="section-label">WORKOUT</span>{day.workout ? <><div className="planned-workout"><div className={`activity-icon ${day.workout.status === 'completed' ? 'completed' : day.workout.status === 'different' ? 'different' : day.workout.status === 'skipped' ? 'skipped' : 'mint'}`}>↗</div><div><strong>{day.workout.type}</strong><span>{day.workout.time} · {day.workout.value}</span></div><span className={`plan-status ${day.workout.status || 'planned'}`}>{day.workout.status || 'planned'}</span></div>{day.workout.status === 'completed' ? <button className="add-plan-link" onClick={() => skipWorkout(dayIndex)}>Mark skipped</button> : day.workout.status === 'skipped' ? <button className="add-plan-link" onClick={() => setWeeklyPlan((currentPlan) => currentPlan.map((currentDay, index) => index === dayIndex ? { ...currentDay, workout: { ...currentDay.workout, status: 'planned' } } : currentDay))}>Plan again</button> : <div className="plan-actions"><button className="completion-btn" onClick={() => markWorkoutComplete(dayIndex)}>✓ Complete</button><button className="add-plan-link" onClick={() => logDifferentWorkout(dayIndex)}>Log different</button><button className="add-plan-link" onClick={() => skipWorkout(dayIndex)}>Skip</button></div>}</> : <button className="add-plan-link" onClick={() => { setPlanDayIndex(dayIndex); setShowPlanWorkout(true); }}>+ Add workout</button>}{day.workout && <button className="add-plan-link" onClick={() => { setPlanDayIndex(dayIndex); setShowPlanWorkout(true); }}>Edit plan</button>}</div><div className="planned-meals"><span className="section-label">MEALS</span>{mealSlots.map((slot) => <label key={slot}><span>{slot}</span><input value={day.meals[slot]} onChange={(event) => updatePlannedMeal(dayIndex, slot, event.target.value)} placeholder="Add a meal" />{day.meals[slot] && <div className="meal-plan-actions"><span className={`plan-status ${day.mealStatus?.[slot] || 'planned'}`}>{day.mealStatus?.[slot] || 'planned'}</span>{day.mealStatus?.[slot] === 'completed' ? <button className="add-plan-link" onClick={() => skipMeal(dayIndex, slot)}>Skip</button> : day.mealStatus?.[slot] === 'skipped' ? <button className="add-plan-link" onClick={() => updatePlannedMeal(dayIndex, slot, day.meals[slot])}>Plan again</button> : <><button className="completion-btn small" onClick={() => markMealComplete(dayIndex, slot)}>✓ Eaten</button><button className="add-plan-link" onClick={() => logDifferentMeal(dayIndex, slot)}>Different</button></>}</div>}</label>)}</div></article>)}</section>
            <section className="mind-plan panel"><div className="panel-header"><div><p className="eyebrow">NOURISH MIND</p><h2>Mind for the week</h2></div><button className="secondary-btn compact" onClick={() => setShowMind(true)}>+ Add extra</button></div><p className="subtle">Three small activities to make room for this week. Add more whenever you do something good for your mind.</p><div className="mind-plan-list">{mindPlan.map((activity) => <div className={`mind-plan-row ${activity.status}`} key={activity.id}><div className="mind-plan-icon">{activity.status === 'completed' ? '✓' : '✦'}</div><div><strong>{activity.type}</strong><span>{activity.target}</span></div>{activity.status === 'completed' ? <span className="plan-status completed">completed</span> : <button className="completion-btn" onClick={() => completeMindPlan(activity.id)}>Mark done</button>}</div>)}</div></section>
          </>}
          {activeTab === 'Heart' && <section className="full-panel panel nourish-heart"><div className="nourish-heading"><p className="eyebrow">NOURISH HEART AND BRAIN</p><h1>Nourish Heart and Brain</h1><p className="subtle">Food that supports your energy, mood, and focus.</p></div><div className="panel-header"><div><p className="eyebrow">TODAY'S FUEL</p><h2>Food log</h2></div><button className="primary-btn compact" onClick={() => setShowMeal(true)}>+ Log food</button></div><div className="meal-list expanded">{meals.map((meal) => <div className="meal-row" key={meal.id}><div className="meal-time">{meal.time}</div><div className="meal-info"><strong>{meal.name}</strong><span>{meal.tag}</span></div><strong className="meal-calories">{meal.calories} <small>kcal</small></strong></div>)}</div></section>}
          {activeTab === 'Body' && <>
            <section className="nourish-heading"><p className="eyebrow">MOVEMENT & ENERGY</p><h1>Nourish Body</h1><p className="subtle">Keep your body moving in ways that feel good.</p></section>
            <section className="metric-grid movement-metrics"><div className="metric-card steps-card"><div className="card-heading"><span>Daily steps</span><span className="muted-label">GOAL 8,000</span></div><div className="metric-value">{steps.toLocaleString()} <small>steps</small></div><div className="progress-track"><span style={{ width: `${Math.min(100, steps / 80)}%` }} /></div><div className="card-foot"><span>{Math.round((steps / 8000) * 100)}% of daily goal</span><button onClick={() => setSteps(steps >= 8000 ? 0 : 8000)}>{steps >= 8000 ? 'Reset' : 'Mark complete'}</button></div></div></section>
            <section className="quick-actions"><button className="primary-btn" onClick={() => setShowWorkout(true)}><span>+</span> Add workout</button></section>
            <section className="full-panel panel"><div className="panel-header"><div><p className="eyebrow">TODAY'S MOVEMENT</p><h2>Workout record</h2></div></div><div className="activity-list expanded">{workouts.map((workout) => <div className="activity-row" key={workout.id}><div className={`activity-icon ${workout.color}`}>{workout.icon}</div><div className="activity-info"><strong>{workout.type}</strong><span>{workout.meta}</span></div><strong className="activity-value">{workout.value}</strong></div>)}</div>{workouts.length === 0 && <div className="empty-state">No workouts yet. Add one to get moving.</div>}</section>
          </>}
        </div>
      </main>

      {showPlanWorkout && <div className="modal-backdrop" onClick={() => setShowPlanWorkout(false)}><form className="modal" onSubmit={addPlannedWorkout} onClick={(event) => event.stopPropagation()}><div className="modal-header"><div><p className="eyebrow">WEEKLY PLAN</p><h2>Plan a workout</h2></div><button type="button" className="close-btn" onClick={() => setShowPlanWorkout(false)}>×</button></div><label>Day<select value={planDayIndex} onChange={(event) => setPlanDayIndex(event.target.value)}>{weeklyPlan.map((day, index) => <option value={index} key={day.day}>{day.day}</option>)}</select></label><label>Workout type<select value={planWorkoutType} onChange={(event) => setPlanWorkoutType(event.target.value)}>{workoutTypes.map((type) => <option key={type}>{type}</option>)}</select></label><label>Time<input type="time" value={planWorkoutTime} onChange={(event) => setPlanWorkoutTime(event.target.value)} /></label><label>{planWorkoutType === 'Walking' || planWorkoutType === 'Running' ? 'Distance (km)' : 'Duration (minutes)'}<input type="number" min="0" step={planWorkoutType === 'Walking' || planWorkoutType === 'Running' ? '0.1' : '1'} placeholder={planWorkoutType === 'Walking' || planWorkoutType === 'Running' ? 'e.g. 3.2' : 'e.g. 45'} value={planWorkoutAmount} onChange={(event) => setPlanWorkoutAmount(event.target.value)} required /></label><button className="primary-btn full" type="submit">Save planned workout</button></form></div>}

      {showMind && <div className="modal-backdrop" onClick={() => setShowMind(false)}><form className="modal" onSubmit={addMindActivity} onClick={(event) => event.stopPropagation()}><div className="modal-header"><div><p className="eyebrow">NOURISH MIND</p><h2>Add activity</h2></div><button type="button" className="close-btn" onClick={() => setShowMind(false)}>×</button></div><label>Activity type<select value={mindType} onChange={(event) => setMindType(event.target.value)}>{mindTypes.map((type) => <option key={type}>{type}</option>)}</select></label><label>What did you do?<input type="text" placeholder="e.g. Morning pages" value={mindName} onChange={(event) => setMindName(event.target.value)} required /></label><label>Duration (minutes)<input type="number" min="0" placeholder="e.g. 20" value={mindDuration} onChange={(event) => setMindDuration(event.target.value)} required /></label><button className="primary-btn full" type="submit">Save activity</button></form></div>}

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {['Focus', 'Body', 'Mind', 'Plan', 'Heart'].map((item) => <button key={item} className={activeTab === item ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => setActiveTab(item)}><Icon>{item === 'Focus' ? '⌂' : item === 'Body' ? '↗' : item === 'Mind' ? '✦' : item === 'Plan' ? '✎' : '◒'}</Icon><span>{item}</span></button>)}
      </nav>

      {showWorkout && <div className="modal-backdrop" onClick={() => setShowWorkout(false)}><form className="modal" onSubmit={addWorkout} onClick={(event) => event.stopPropagation()}><div className="modal-header"><div><p className="eyebrow">MOVEMENT</p><h2>Add workout</h2></div><button type="button" className="close-btn" onClick={() => setShowWorkout(false)}>×</button></div><label>Workout type<select value={workoutType} onChange={(event) => setWorkoutType(event.target.value)}>{workoutTypes.map((type) => <option key={type}>{type}</option>)}</select></label>{(workoutType === 'Walking' || workoutType === 'Running') ? <label>Distance (km)<input type="number" min="0" step="0.1" placeholder="e.g. 3.2" value={workoutAmount} onChange={(event) => setWorkoutAmount(event.target.value)} required /></label> : <label>Duration (minutes)<input type="number" min="0" placeholder="e.g. 45" value={workoutTime} onChange={(event) => setWorkoutTime(event.target.value)} required /></label>}<button className="primary-btn full" type="submit">Save workout</button></form></div>}
      {showMeal && <div className="modal-backdrop" onClick={() => setShowMeal(false)}><form className="modal" onSubmit={addMeal} onClick={(event) => event.stopPropagation()}><div className="modal-header"><div><p className="eyebrow">NUTRITION</p><h2>Log food</h2></div><button type="button" className="close-btn" onClick={() => setShowMeal(false)}>×</button></div><label>Time of day<input type="time" value={mealTime} onChange={(event) => setMealTime(event.target.value)} required /></label><label>What did you eat?<input type="text" placeholder="e.g. Greek yogurt with berries" value={mealName} onChange={(event) => setMealName(event.target.value)} required /></label><label>Approximate calories<input type="number" min="0" placeholder="e.g. 280" value={mealCalories} onChange={(event) => setMealCalories(event.target.value)} required /></label><button className="primary-btn full" type="submit">Save food</button></form></div>}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
