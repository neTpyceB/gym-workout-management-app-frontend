import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  buildAvailabilityCalendar,
  formatAvailabilityDate,
  formatAvailabilityMonth,
  getAvailabilityWeekdays,
  shiftAvailabilityMonth,
} from '../availability/calendar';
import {
  createAvailability,
  deleteAvailability,
  fetchAvailabilityByDate,
  type AvailabilitySlot,
  type CreateAvailabilityInput,
  updateAvailabilityStatus,
} from '../availability/availability-api';
import { useAuthStore } from '../auth/auth-store';
import {
  createWorkout,
  fetchWorkouts,
  type CreateWorkoutInput,
} from '../workouts/workouts-api';

const tabs = ['Workout', 'Client', 'Availability', 'Book Slots'] as const;
type MainTab = (typeof tabs)[number];
type ActiveView = MainTab | 'Add Workout';
type DraftExercise = {
  name: string;
  reps: string;
  sets: string;
};
type DraftDay = {
  exercises: DraftExercise[];
  name: string;
};

function createEmptyExercise(): DraftExercise {
  return {
    name: '',
    reps: '',
    sets: '',
  };
}

function createEmptyDay(): DraftDay {
  return {
    exercises: [createEmptyExercise()],
    name: '',
  };
}

function createInitialDays(): DraftDay[] {
  return [createEmptyDay()];
}

function buildWorkoutPayload(
  name: string,
  description: string,
  days: DraftDay[],
): CreateWorkoutInput {
  return {
    days: days.map((day) => ({
      exercises: day.exercises.map((exercise) => {
        const reps = Number(exercise.reps);
        const sets = Number(exercise.sets);

        return {
          name: exercise.name.trim(),
          reps: Number.isInteger(reps) && reps >= 0 ? reps : 0,
          sets: Number.isInteger(sets) && sets >= 0 ? sets : 0,
        };
      }),
      name: day.name.trim(),
    })),
    description: description.trim(),
    name: name.trim(),
  };
}

function countWords(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function EmptyView({ testID }: { testID: string }) {
  return (
    <View collapsable={false} style={styles.emptyView} testID={testID}>
      <Text style={styles.emptyMarker}>n/a</Text>
    </View>
  );
}

export function HomeScreen() {
  const availabilityWeekdays = getAvailabilityWeekdays();
  const clearSession = useAuthStore((state) => state.clearSession);
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  const [activeView, setActiveView] = useState<ActiveView>('Workout');
  const [availabilityDates, setAvailabilityDates] = useState<string[]>([]);
  const [availabilityEndTime, setAvailabilityEndTime] = useState('');
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [availabilityMonth, setAvailabilityMonth] = useState(new Date(2025, 1, 1));
  const [availabilitySessionName, setAvailabilitySessionName] = useState('');
  const [availabilityStartTime, setAvailabilityStartTime] = useState('');
  const [bookSlotsError, setBookSlotsError] = useState<string | null>(null);
  const [bookSlotsMonth, setBookSlotsMonth] = useState(new Date(2025, 1, 1));
  const [bookSlotsSelectedDate, setBookSlotsSelectedDate] = useState('2025-02-06');
  const [description, setDescription] = useState('');
  const [days, setDays] = useState<DraftDay[]>(createInitialDays);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isRepeatEnabled, setIsRepeatEnabled] = useState(false);
  const [name, setName] = useState('');
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const workoutsQuery = useQuery({
    enabled: Boolean(token),
    queryFn: () => fetchWorkouts(token!),
    queryKey: ['workouts', token],
  });
  const bookSlotsQuery = useQuery({
    enabled: Boolean(token),
    queryFn: () => fetchAvailabilityByDate(token!, bookSlotsSelectedDate),
    queryKey: ['availability', token, bookSlotsSelectedDate],
  });
  const createWorkoutMutation = useMutation({
    mutationFn: (payload: CreateWorkoutInput) => createWorkout(token!, payload),
    onError: () => {
      setSubmitError('Unable to save workout.');
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['workouts', token],
      });
      setDescription('');
      setDays(createInitialDays());
      setName('');
      setSelectedDayIndex(0);
      setSubmitError(null);
      setActiveView('Workout');
    },
  });
  const createAvailabilityMutation = useMutation({
    mutationFn: (payload: CreateAvailabilityInput) =>
      createAvailability(token!, payload),
    onError: () => {
      setAvailabilityError(
        'Fill in date, start time, end time, and session name.',
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['availability', token],
      });
      setAvailabilityDates([]);
      setAvailabilityEndTime('');
      setAvailabilityError(null);
      setAvailabilitySessionName('');
      setAvailabilityStartTime('');
      setIsRepeatEnabled(false);
    },
  });
  const updateAvailabilityStatusMutation = useMutation({
    mutationFn: ({
      slotId,
      status,
    }: {
      slotId: string;
      status: AvailabilitySlot['status'];
    }) => updateAvailabilityStatus(token!, slotId, status),
    onError: () => {
      setBookSlotsError('Unable to update availability.');
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['availability', token],
      });
      setBookSlotsError(null);
    },
  });
  const deleteAvailabilityMutation = useMutation({
    mutationFn: (slotId: string) => deleteAvailability(token!, slotId),
    onError: () => {
      setBookSlotsError('Unable to delete availability.');
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['availability', token],
      });
      setBookSlotsError(null);
    },
  });
  const selectedDay = days[selectedDayIndex]!;
  const remainingWords = Math.max(45 - countWords(description), 0);
  const activeTab: MainTab =
    activeView === 'Add Workout' ? 'Workout' : activeView;
  const selectedAvailabilityDate = availabilityDates[0] ?? null;
  const availabilityCalendarDays = buildAvailabilityCalendar(availabilityMonth);
  const bookSlotsCalendarDays = buildAvailabilityCalendar(bookSlotsMonth);

  const openView = (view: ActiveView) => {
    setActiveView(view);
    setAvailabilityError(null);
    setBookSlotsError(null);
    setIsMenuOpen(false);
    setSubmitError(null);
  };

  const openAddWorkout = () => {
    setSelectedDayIndex(0);
    openView('Add Workout');
  };

  const addDay = () => {
    setDays((currentDays) => {
      const nextDays = [...currentDays, createEmptyDay()];
      setSelectedDayIndex(nextDays.length - 1);
      return nextDays;
    });
  };

  const removeDay = (dayIndex: number) => {
    setDays((currentDays) => {
      if (currentDays.length === 1) {
        setSelectedDayIndex(0);
        return createInitialDays();
      }

      const nextDays = currentDays.filter((_, index) => index !== dayIndex);

      setSelectedDayIndex((currentSelectedDayIndex) => {
        if (currentSelectedDayIndex === dayIndex) {
          return Math.max(0, Math.min(dayIndex - 1, nextDays.length - 1));
        }

        if (currentSelectedDayIndex > dayIndex) {
          return currentSelectedDayIndex - 1;
        }

        return currentSelectedDayIndex;
      });

      return nextDays;
    });
  };

  const addExercise = (dayIndex: number) => {
    setDays((currentDays) =>
      currentDays.map((day, index) =>
        index === dayIndex
          ? {
              ...day,
              exercises: [...day.exercises, createEmptyExercise()],
            }
          : day,
      ),
    );
  };

  const removeExercise = (dayIndex: number, exerciseIndex: number) => {
    setDays((currentDays) =>
      currentDays.map((day, index) => {
        if (index !== dayIndex) {
          return day;
        }

        if (day.exercises.length === 1) {
          return {
            ...day,
            exercises: [createEmptyExercise()],
          };
        }

        return {
          ...day,
          exercises: day.exercises.filter(
            (_, currentExerciseIndex) => currentExerciseIndex !== exerciseIndex,
          ),
        };
      }),
    );
  };

  const updateDayName = (dayIndex: number, value: string) => {
    setDays((currentDays) =>
      currentDays.map((day, index) =>
        index === dayIndex
          ? {
              ...day,
              name: value,
            }
          : day,
      ),
    );
  };

  const updateExercise = (
    dayIndex: number,
    exerciseIndex: number,
    field: keyof DraftExercise,
    value: string,
  ) => {
    setDays((currentDays) =>
      currentDays.map((day, index) =>
        index === dayIndex
          ? {
              ...day,
              exercises: day.exercises.map((exercise, currentExerciseIndex) =>
                currentExerciseIndex === exerciseIndex
                  ? {
                      ...exercise,
                      [field]: value,
                    }
                  : exercise,
              ),
            }
          : day,
      ),
    );
  };

  const submitWorkout = () => {
    setSubmitError(null);
    createWorkoutMutation.mutate(buildWorkoutPayload(name, description, days));
  };

  const toggleAvailabilityDate = (date: string) => {
    setAvailabilityDates((currentDates) => {
      if (!isRepeatEnabled) {
        return [date];
      }

      if (currentDates.includes(date)) {
        return currentDates.filter((currentDate) => currentDate !== date);
      }

      return [...currentDates, date].sort();
    });
  };

  const toggleRepeatSessions = () => {
    setIsRepeatEnabled((currentValue) => {
      const nextValue = !currentValue;

      if (!nextValue && availabilityDates.length > 1) {
        setAvailabilityDates([availabilityDates[0]!]);
      }

      return nextValue;
    });
  };

  const submitAvailability = () => {
    if (
      availabilityDates.length === 0 ||
      !availabilityStartTime.trim() ||
      !availabilityEndTime.trim() ||
      !availabilitySessionName.trim()
    ) {
      setAvailabilityError(
        'Fill in date, start time, end time, and session name.',
      );
      return;
    }

    setAvailabilityError(null);
    createAvailabilityMutation.mutate({
      dates: availabilityDates,
      endTime: availabilityEndTime.trim(),
      sessionName: availabilitySessionName.trim(),
      startTime: availabilityStartTime.trim(),
    });
  };

  const headerTitle =
    activeView === 'Add Workout' ? 'Add Workout Plan' : 'Workout Management';
  const kicker =
    activeView === 'Add Workout'
      ? 'Gym Prebuilt Workout Plans'
      : 'Gym Workout-Management';

  return (
    <View style={styles.screen}>
      <View style={styles.device}>
        {isMenuOpen ? (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsMenuOpen(false)}
              style={styles.menuOverlay}
              testID="side-menu-overlay"
            />
            <View style={styles.sideMenu} testID="side-menu">
              <Text style={styles.sideMenuTitle}>Menu</Text>
              {tabs.map((tab) => {
                const isActive = tab === activeTab;

                return (
                  <Pressable
                    key={tab}
                    accessibilityRole="button"
                    onPress={() => openView(tab)}
                    style={styles.sideMenuItem}
                    testID={`side-menu-item-${tab}`}
                  >
                    <Text
                      style={[
                        styles.sideMenuLabel,
                        isActive ? styles.sideMenuLabelActive : null,
                      ]}
                    >
                      {tab}
                    </Text>
                  </Pressable>
                );
              })}
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setIsMenuOpen(false);
                  clearSession();
                }}
                style={styles.sideMenuLogout}
                testID="logout-button"
              >
                <Text style={styles.sideMenuLogoutLabel}>Log Out</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        <Text style={styles.kicker}>{kicker}</Text>

        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setIsMenuOpen(true)}
            style={styles.menuButton}
            testID="menu-button"
          >
            <Text style={styles.menuIcon}>☰</Text>
          </Pressable>
          <Text style={styles.headerTitle}>{headerTitle}</Text>
          <View style={styles.headerActions}>
            <Text style={styles.headerIcon}>↻</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => openView('Workout')}
              testID="header-back-button"
            >
              <Text style={styles.headerIcon}>←</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.tabs}>
          {tabs.map((tab) => {
            const isActive = tab === activeTab;

            return (
              <Pressable
                key={tab}
                accessibilityRole="button"
                onPress={() => openView(tab)}
                style={styles.tab}
                testID={isActive ? `active-tab-${tab}` : `tab-${tab}`}
              >
                <Text
                  style={[styles.tabLabel, isActive ? styles.tabLabelActive : null]}
                >
                  {tab}
                </Text>
                <View
                  style={[
                    styles.tabUnderline,
                    isActive ? styles.tabUnderlineActive : null,
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        {activeView === 'Workout' ? (
          <ScrollView
            contentContainerStyle={styles.workoutContent}
            style={styles.contentScroll}
          >
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Custom Workout Plans</Text>
            </View>

            {workoutsQuery.isError ? (
              <Text style={styles.feedbackText}>Unable to load workouts.</Text>
            ) : null}

            {workoutsQuery.data?.map((workout) => (
              <View
                key={workout.id}
                style={styles.workoutRow}
                testID={`workout-plan-${workout.id}`}
              >
                <Text style={styles.workoutRowLabel}>
                  {workout.name} - {workout.days.length}{' '}
                  {workout.days.length === 1 ? 'day' : 'days'}
                </Text>
              </View>
            ))}

            <Pressable
              accessibilityRole="button"
              onPress={openAddWorkout}
              style={styles.addButton}
              testID="add-workout-button"
            >
              <Text style={styles.addButtonLabel}>+</Text>
            </Pressable>
          </ScrollView>
        ) : null}

        {activeView === 'Add Workout' ? (
          <ScrollView
            contentContainerStyle={styles.editorContent}
            style={styles.contentScroll}
            testID="add-workout-view"
          >
            <TextInput
              onChangeText={setName}
              placeholder="Beginner’s Workout - 3 days"
              style={styles.planNameInput}
              testID="workout-name-input"
              value={name}
            />

            {days.map((day, dayIndex) => {
              const isSelected = dayIndex === selectedDayIndex;

              return (
                <View key={`day-${dayIndex}`} style={styles.dayRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setSelectedDayIndex(dayIndex)}
                    style={[
                      styles.dayChip,
                      isSelected ? styles.dayChipActive : null,
                    ]}
                    testID={`select-day-button-${dayIndex}`}
                  >
                    <Text
                      style={[
                        styles.dayChipLabel,
                        isSelected ? styles.dayChipLabelActive : null,
                      ]}
                    >
                      Day {dayIndex + 1}
                    </Text>
                  </Pressable>
                  <TextInput
                    onChangeText={(value) => updateDayName(dayIndex, value)}
                    placeholder={dayIndex === 0 ? 'Chest' : ''}
                    style={styles.dayNameInput}
                    testID={`day-name-input-${dayIndex}`}
                    value={day.name}
                  />
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => removeDay(dayIndex)}
                    style={styles.deleteButton}
                    testID={`delete-day-button-${dayIndex}`}
                  >
                    <Text style={styles.deleteIcon}>🗑</Text>
                  </Pressable>
                </View>
              );
            })}

            <Pressable
              accessibilityRole="button"
              onPress={addDay}
              style={styles.inlinePlusButton}
              testID="add-day-button"
            >
              <Text style={styles.inlinePlusLabel}>+</Text>
            </Pressable>

            <View style={styles.exerciseHeader}>
              <Text style={styles.exerciseHeaderSpacer}> </Text>
              <Text style={styles.exerciseHeaderLabel}>Sets</Text>
              <Text style={styles.exerciseHeaderLabel}>Reps</Text>
              <Text style={styles.exerciseHeaderDeleteSpacer}> </Text>
            </View>

            {selectedDay?.exercises.map((exercise, exerciseIndex) => (
              <View
                key={`exercise-${selectedDayIndex}-${exerciseIndex}`}
                style={styles.exerciseRow}
              >
                <TextInput
                  onChangeText={(value) =>
                    updateExercise(selectedDayIndex, exerciseIndex, 'name', value)
                  }
                  placeholder={exerciseIndex === 0 ? 'Chest' : 'Bench Press'}
                  style={styles.exerciseNameInput}
                  testID={`exercise-name-input-${selectedDayIndex}-${exerciseIndex}`}
                  value={exercise.name}
                />
                <TextInput
                  inputMode="numeric"
                  onChangeText={(value) =>
                    updateExercise(selectedDayIndex, exerciseIndex, 'sets', value)
                  }
                  placeholder="8"
                  style={styles.exerciseNumberInput}
                  testID={`exercise-sets-input-${selectedDayIndex}-${exerciseIndex}`}
                  value={exercise.sets}
                />
                <TextInput
                  inputMode="numeric"
                  onChangeText={(value) =>
                    updateExercise(selectedDayIndex, exerciseIndex, 'reps', value)
                  }
                  placeholder={exerciseIndex === 0 ? '5-8' : '5'}
                  style={styles.exerciseNumberInput}
                  testID={`exercise-reps-input-${selectedDayIndex}-${exerciseIndex}`}
                  value={exercise.reps}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => removeExercise(selectedDayIndex, exerciseIndex)}
                  style={styles.deleteButton}
                  testID={`delete-exercise-button-${selectedDayIndex}-${exerciseIndex}`}
                >
                  <Text style={styles.deleteIcon}>🗑</Text>
                </Pressable>
              </View>
            ))}

            <Pressable
              accessibilityRole="button"
              onPress={() => addExercise(selectedDayIndex)}
              style={styles.bottomPlusButton}
              testID={`add-exercise-button-${selectedDayIndex}`}
            >
              <Text style={styles.inlinePlusLabel}>+</Text>
            </Pressable>

            <View style={styles.notesCard}>
              <TextInput
                multiline
                onChangeText={setDescription}
                placeholder={'Bench Press: www.benchpress.com\nEat Oats'}
                style={styles.notesInput}
                testID="workout-description-input"
                value={description}
              />
              <Text style={styles.wordsRemaining}>{remainingWords} words remaining</Text>
            </View>

            {submitError ? (
              <Text style={styles.errorText} testID="workout-form-error">
                {submitError}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={submitWorkout}
              style={styles.submitButton}
              testID="submit-workout-button"
            >
              <Text style={styles.submitButtonLabel}>
                {createWorkoutMutation.isPending ? 'Saving...' : 'Submit'}
              </Text>
            </Pressable>
          </ScrollView>
        ) : null}

        {activeView === 'Client' ? <EmptyView testID="view-client" /> : null}
        {activeView === 'Availability' ? (
          <ScrollView
            contentContainerStyle={styles.availabilityContent}
            style={styles.contentScroll}
            testID="view-availability"
          >
            <Text style={styles.availabilityTitle}>Set Availability</Text>

            <Text style={styles.availabilityLabel}>Date*</Text>
            <View style={styles.availabilityField} testID="availability-date-display">
              <Text style={styles.availabilityFieldText}>
                {formatAvailabilityDate(selectedAvailabilityDate) || ' '}
              </Text>
              <Text style={styles.availabilityCalendarIcon}>🗓</Text>
            </View>

            <View style={styles.availabilityTimeLabels}>
              <Text style={styles.availabilitySecondaryLabel}>Start Time*</Text>
              <Text style={styles.availabilitySecondaryLabel}>End Time*</Text>
            </View>

            <View style={styles.availabilityTimeRow}>
              <TextInput
                onChangeText={setAvailabilityStartTime}
                placeholder="11:30 AM"
                style={styles.availabilityTimeInput}
                testID="availability-start-time-input"
                value={availabilityStartTime}
              />
              <TextInput
                onChangeText={setAvailabilityEndTime}
                placeholder="11:45 AM"
                style={styles.availabilityTimeInput}
                testID="availability-end-time-input"
                value={availabilityEndTime}
              />
            </View>

            <View style={styles.repeatRow}>
              <Text style={styles.repeatLabel}>Repeat Sessions</Text>
              <Pressable
                accessibilityRole="button"
                onPress={toggleRepeatSessions}
                style={[
                  styles.repeatToggle,
                  isRepeatEnabled ? styles.repeatToggleActive : null,
                ]}
                testID="availability-repeat-toggle"
              >
                <View
                  style={[
                    styles.repeatThumb,
                    isRepeatEnabled ? styles.repeatThumbActive : null,
                  ]}
                />
              </Pressable>
            </View>

            <View style={styles.calendarCard}>
              <View style={styles.calendarHeader}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    setAvailabilityMonth((currentDate) =>
                      shiftAvailabilityMonth(currentDate, -1),
                    )
                  }
                  testID="availability-prev-month-button"
                >
                  <Text style={styles.calendarArrow}>‹</Text>
                </Pressable>
                <Text style={styles.calendarMonthLabel}>
                  {formatAvailabilityMonth(availabilityMonth)}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    setAvailabilityMonth((currentDate) =>
                      shiftAvailabilityMonth(currentDate, 1),
                    )
                  }
                  testID="availability-next-month-button"
                >
                  <Text style={styles.calendarArrow}>›</Text>
                </Pressable>
              </View>

              <View style={styles.calendarWeekdayRow}>
                {availabilityWeekdays.map((weekday, index) => (
                  <Text key={`${weekday}-${index}`} style={styles.calendarWeekday}>
                    {weekday}
                  </Text>
                ))}
              </View>

              <View style={styles.calendarGrid}>
                {availabilityCalendarDays.map((day, index) => {
                  const isSelected =
                    day.date !== null && availabilityDates.includes(day.date);

                  return (
                    <Pressable
                      key={day.date ?? `blank-${index}`}
                      accessibilityRole="button"
                      disabled={!day.date}
                      onPress={day.date ? () => toggleAvailabilityDate(day.date) : undefined}
                      style={[
                        styles.calendarDay,
                        isSelected ? styles.calendarDaySelected : null,
                      ]}
                      testID={
                        day.date
                          ? `availability-date-cell-${day.date}`
                          : undefined
                      }
                    >
                      <Text
                        style={[
                          styles.calendarDayLabel,
                          isSelected ? styles.calendarDayLabelSelected : null,
                        ]}
                      >
                        {day.dayLabel}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Text style={styles.availabilityLabel}>Session Name*</Text>
            <TextInput
              onChangeText={setAvailabilitySessionName}
              placeholder="PT"
              style={styles.availabilityNameInput}
              testID="availability-session-name-input"
              value={availabilitySessionName}
            />

            {availabilityError ? (
              <Text style={styles.errorText} testID="availability-form-error">
                {availabilityError}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={submitAvailability}
              style={styles.createButton}
              testID="create-availability-button"
            >
              <Text style={styles.createButtonLabel}>Create</Text>
            </Pressable>
          </ScrollView>
        ) : null}
        {activeView === 'Book Slots' ? (
          <ScrollView
            contentContainerStyle={styles.bookSlotsContent}
            style={styles.contentScroll}
            testID="view-book-slots"
          >
            <Text style={styles.bookSlotsTitle}>Book Client Slots</Text>

            <View style={styles.calendarCard}>
              <View style={styles.calendarHeader}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    setBookSlotsMonth((currentDate) =>
                      shiftAvailabilityMonth(currentDate, -1),
                    )
                  }
                  testID="book-slots-prev-month-button"
                >
                  <Text style={styles.calendarArrow}>‹</Text>
                </Pressable>
                <Text style={styles.calendarMonthLabel}>
                  {formatAvailabilityMonth(bookSlotsMonth)}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    setBookSlotsMonth((currentDate) =>
                      shiftAvailabilityMonth(currentDate, 1),
                    )
                  }
                  testID="book-slots-next-month-button"
                >
                  <Text style={styles.calendarArrow}>›</Text>
                </Pressable>
              </View>

              <View style={styles.calendarWeekdayRow}>
                {availabilityWeekdays.map((weekday, index) => (
                  <Text key={`${weekday}-${index}`} style={styles.calendarWeekday}>
                    {weekday}
                  </Text>
                ))}
              </View>

              <View style={styles.calendarGrid}>
                {bookSlotsCalendarDays.map((day, index) => {
                  const isSelected = day.date === bookSlotsSelectedDate;

                  return (
                    <Pressable
                      key={day.date ?? `book-slots-blank-${index}`}
                      accessibilityRole="button"
                      disabled={!day.date}
                      onPress={day.date ? () => setBookSlotsSelectedDate(day.date) : undefined}
                      style={[
                        styles.calendarDay,
                        isSelected ? styles.calendarDaySelected : null,
                      ]}
                      testID={
                        day.date ? `book-slots-date-cell-${day.date}` : undefined
                      }
                    >
                      <Text
                        style={[
                          styles.calendarDayLabel,
                          isSelected ? styles.calendarDayLabelSelected : null,
                        ]}
                      >
                        {day.dayLabel}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Text style={styles.bookSlotsLabel}>Available Slots:</Text>

            {bookSlotsQuery.isError || bookSlotsError ? (
              <Text style={styles.errorText} testID="book-slots-error">
                {bookSlotsError ?? 'Unable to load availability.'}
              </Text>
            ) : null}

            {bookSlotsQuery.data?.length ? (
              bookSlotsQuery.data.map((slot) => (
                <View key={slot.id} style={styles.bookSlotRow} testID={`book-slot-${slot.id}`}>
                  <View style={styles.bookSlotTimeBadge}>
                    <Text style={styles.bookSlotTimeLabel}>
                      {slot.startTime} - {slot.endTime}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      updateAvailabilityStatusMutation.mutate({
                        slotId: slot.id,
                        status: slot.status === 'OPEN' ? 'BUSY' : 'OPEN',
                      })
                    }
                    style={[
                      styles.bookSlotStatusButton,
                      slot.status === 'OPEN'
                        ? styles.bookSlotStatusOpen
                        : styles.bookSlotStatusBusy,
                    ]}
                    testID={`book-slot-status-button-${slot.id}`}
                  >
                    <Text style={styles.bookSlotStatusLabel}>
                      {slot.status === 'OPEN' ? 'Open' : 'Busy'}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => deleteAvailabilityMutation.mutate(slot.id)}
                    style={styles.deleteButton}
                    testID={`delete-book-slot-button-${slot.id}`}
                  >
                    <Text style={styles.deleteIcon}>🗑</Text>
                  </Pressable>
                </View>
              ))
            ) : (
              <Text style={styles.bookSlotsEmpty}>n/a</Text>
            )}
          </ScrollView>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#56b24d',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    marginTop: 22,
    width: 34,
  },
  addButtonLabel: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 28,
    marginTop: -2,
  },
  availabilityCalendarIcon: {
    color: '#8a8a8a',
    fontSize: 14,
    lineHeight: 18,
  },
  availabilityContent: {
    paddingBottom: 24,
    paddingHorizontal: 12,
    paddingTop: 18,
  },
  availabilityField: {
    alignItems: 'center',
    borderColor: '#d7d7d7',
    borderRadius: 7,
    borderWidth: 1,
    flexDirection: 'row',
    height: 36,
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  availabilityFieldText: {
    color: '#7b7b7b',
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  availabilityLabel: {
    color: '#8f8f8f',
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
    marginBottom: 5,
    marginTop: 14,
  },
  availabilityNameInput: {
    borderColor: '#d7d7d7',
    borderRadius: 7,
    borderWidth: 1,
    color: '#4a4a4a',
    fontSize: 13,
    height: 40,
    paddingHorizontal: 10,
  },
  availabilitySecondaryLabel: {
    color: '#8f8f8f',
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
  },
  availabilityTimeInput: {
    borderColor: '#d7d7d7',
    borderRadius: 7,
    borderWidth: 1,
    color: '#7b7b7b',
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    height: 40,
    paddingHorizontal: 10,
  },
  availabilityTimeLabels: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 5,
    marginTop: 10,
  },
  availabilityTimeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  availabilityTitle: {
    color: '#3f3f3f',
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
    marginBottom: 12,
    textAlign: 'center',
  },
  bookSlotRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  bookSlotStatusBusy: {
    backgroundColor: '#e1e1e1',
  },
  bookSlotStatusButton: {
    alignItems: 'center',
    borderRadius: 2,
    height: 24,
    justifyContent: 'center',
    width: 64,
  },
  bookSlotStatusLabel: {
    color: '#7ab86e',
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 14,
  },
  bookSlotStatusOpen: {
    backgroundColor: '#def4d9',
  },
  bookSlotTimeBadge: {
    alignItems: 'center',
    borderColor: '#8fd08b',
    borderRadius: 6,
    borderWidth: 1,
    height: 24,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  bookSlotTimeLabel: {
    color: '#7b7b7b',
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 14,
  },
  bookSlotsContent: {
    paddingBottom: 24,
    paddingHorizontal: 12,
    paddingTop: 18,
  },
  bookSlotsEmpty: {
    color: '#8b8b8b',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
    marginTop: 18,
  },
  bookSlotsLabel: {
    color: '#4b4b4b',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
    marginTop: 14,
  },
  bookSlotsTitle: {
    color: '#3f3f3f',
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
    marginBottom: 14,
    textAlign: 'center',
  },
  bottomPlusButton: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#56b24d',
    borderRadius: 999,
    height: 28,
    justifyContent: 'center',
    marginBottom: 10,
    marginTop: 8,
    width: 28,
  },
  contentScroll: {
    flex: 1,
  },
  calendarArrow: {
    color: '#4c4c4c',
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 20,
  },
  calendarCard: {
    borderColor: '#dedede',
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 14,
    paddingBottom: 10,
    paddingHorizontal: 8,
    paddingTop: 10,
  },
  calendarDay: {
    alignItems: 'center',
    borderRadius: 999,
    height: 26,
    justifyContent: 'center',
    width: 26,
  },
  calendarDayLabel: {
    color: '#686868',
    fontSize: 11,
    lineHeight: 14,
  },
  calendarDayLabelSelected: {
    color: '#ffffff',
    fontWeight: '700',
  },
  calendarDaySelected: {
    backgroundColor: '#56b24d',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  calendarHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  calendarMonthLabel: {
    color: '#4d4d4d',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  calendarWeekday: {
    color: '#8d8d8d',
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 12,
    textAlign: 'center',
    width: 26,
  },
  calendarWeekdayRow: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  createButton: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#56b24d',
    borderRadius: 6,
    height: 30,
    justifyContent: 'center',
    marginTop: 48,
    width: 68,
  },
  createButtonLabel: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  dayChip: {
    alignItems: 'center',
    borderRadius: 999,
    height: 34,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  dayChipActive: {
    backgroundColor: '#56b24d',
  },
  dayChipLabel: {
    color: '#56b24d',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  dayChipLabelActive: {
    color: '#ffffff',
  },
  dayNameInput: {
    borderColor: '#d8d8d8',
    borderRadius: 8,
    borderWidth: 1,
    color: '#4a4a4a',
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    height: 34,
    paddingHorizontal: 10,
  },
  dayRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  deleteButton: {
    alignItems: 'center',
    height: 28,
    justifyContent: 'center',
    width: 22,
  },
  deleteIcon: {
    color: '#e56757',
    fontSize: 16,
    lineHeight: 18,
  },
  device: {
    backgroundColor: '#ffffff',
    height: 614,
    marginTop: 49,
    overflow: 'hidden',
    position: 'relative',
    width: 300,
  },
  editorContent: {
    paddingBottom: 22,
    paddingHorizontal: 12,
    paddingTop: 18,
  },
  emptyMarker: {
    color: '#8b8b8b',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  emptyView: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    width: '100%',
  },
  errorText: {
    color: '#d93e32',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 4,
    marginTop: 8,
  },
  exerciseHeaderDeleteSpacer: {
    width: 22,
  },
  exerciseHeaderLabel: {
    color: '#4b4b4b',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
    textAlign: 'center',
    width: 44,
  },
  exerciseHeaderSpacer: {
    flex: 1,
  },
  exerciseNameInput: {
    borderBottomColor: '#d5d5d5',
    borderBottomWidth: 1,
    color: '#4a4a4a',
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    paddingBottom: 10,
    paddingHorizontal: 2,
    paddingTop: 10,
  },
  exerciseNumberInput: {
    borderColor: '#8fd08b',
    borderRadius: 4,
    borderWidth: 1,
    color: '#6a6a6a',
    fontSize: 12,
    fontWeight: '600',
    height: 24,
    marginTop: 4,
    textAlign: 'center',
    width: 30,
  },
  exerciseRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  feedbackText: {
    color: '#d93e32',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    marginTop: 14,
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#56b24d',
    flexDirection: 'row',
    height: 78,
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  headerActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  headerIcon: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 20,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
    marginLeft: 8,
    maxWidth: 170,
  },
  inlinePlusButton: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#56b24d',
    borderRadius: 999,
    height: 24,
    justifyContent: 'center',
    marginBottom: 8,
    marginTop: 10,
    width: 24,
  },
  inlinePlusLabel: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 18,
    marginTop: -1,
  },
  kicker: {
    color: '#b7b7b7',
    fontSize: 16,
    fontWeight: '400',
    left: 1,
    lineHeight: 22,
    position: 'absolute',
    top: -29,
  },
  menuButton: {
    alignItems: 'center',
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  menuIcon: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 24,
  },
  menuOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 2,
  },
  notesCard: {
    borderColor: '#dedede',
    borderRadius: 10,
    borderWidth: 1,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
    marginBottom: 12,
    minHeight: 104,
    paddingBottom: 10,
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  notesInput: {
    color: '#7d7d7d',
    fontSize: 12,
    lineHeight: 16,
    minHeight: 64,
    textAlignVertical: 'top',
  },
  planNameInput: {
    borderColor: '#dcdcdc',
    borderRadius: 10,
    borderWidth: 1,
    color: '#7a7a7a',
    fontSize: 13,
    fontWeight: '600',
    height: 42,
    marginBottom: 12,
    paddingHorizontal: 10,
  },
  repeatLabel: {
    color: '#4d4d4d',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
  },
  repeatRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  repeatThumb: {
    backgroundColor: '#ffffff',
    borderRadius: 999,
    height: 14,
    left: 2,
    position: 'absolute',
    top: 2,
    width: 14,
  },
  repeatThumbActive: {
    left: 16,
  },
  repeatToggle: {
    backgroundColor: '#d7d7d7',
    borderRadius: 999,
    height: 18,
    position: 'relative',
    width: 32,
  },
  repeatToggleActive: {
    backgroundColor: '#56b24d',
  },
  screen: {
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 50,
  },
  sectionCard: {
    backgroundColor: '#f8f8f8',
    borderColor: '#ececec',
    borderRadius: 10,
    borderWidth: 1,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: 10,
  },
  sectionTitle: {
    color: '#4b4b4b',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 18,
  },
  sideMenu: {
    backgroundColor: '#ffffff',
    bottom: 0,
    left: 0,
    paddingHorizontal: 18,
    paddingTop: 100,
    position: 'absolute',
    top: 0,
    width: 186,
    zIndex: 3,
  },
  sideMenuItem: {
    borderBottomColor: '#e4e4e4',
    borderBottomWidth: 1,
    paddingVertical: 14,
  },
  sideMenuLabel: {
    color: '#3e3e3e',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  sideMenuLabelActive: {
    color: '#56b24d',
  },
  sideMenuLogout: {
    marginTop: 28,
    paddingVertical: 14,
  },
  sideMenuLogoutLabel: {
    color: '#d93e32',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 18,
  },
  sideMenuTitle: {
    color: '#4c4c4c',
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 20,
    marginBottom: 18,
  },
  submitButton: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#56b24d',
    borderRadius: 10,
    height: 38,
    justifyContent: 'center',
    width: 100,
  },
  submitButtonLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
  },
  tab: {
    alignItems: 'center',
    flex: 1,
    minWidth: 86,
  },
  tabLabel: {
    color: '#3e3e3e',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  tabLabelActive: {
    color: '#56b24d',
  },
  tabUnderline: {
    backgroundColor: 'transparent',
    borderRadius: 999,
    height: 3,
    marginTop: 10,
    width: 47,
  },
  tabUnderlineActive: {
    backgroundColor: '#56b24d',
  },
  tabs: {
    alignItems: 'center',
    borderBottomColor: '#cfcfcf',
    borderBottomWidth: 1,
    flexDirection: 'row',
    height: 54,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  wordsRemaining: {
    alignSelf: 'flex-end',
    color: '#f0a366',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  workoutContent: {
    paddingBottom: 24,
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  workoutRow: {
    borderBottomColor: '#d0d0d0',
    borderBottomWidth: 1,
    marginTop: 20,
    paddingBottom: 8,
  },
  workoutRowLabel: {
    color: '#4b4b4b',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
});
