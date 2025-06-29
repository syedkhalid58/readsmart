import React, { createContext, useReducer, useEffect } from 'react';

// Define the shape of our state
type LevelState = {
  [key: string]: {  // topic_id
    [key: string]: { // purpose_id (goal)
      level1Completed: boolean;
      level2Unlocked: boolean;
      level2Completed: boolean;
    }
  }
};

// Define the actions for our reducer
type LevelAction = 
  | { type: 'COMPLETE_LEVEL_1'; topic: string; purpose: string }
  | { type: 'UNLOCK_LEVEL_2'; topic: string; purpose: string }
  | { type: 'COMPLETE_LEVEL_2'; topic: string; purpose: string }
  | { type: 'RESET' };

// Initial state with SRL topic and two purposes
const initialState: LevelState = {
  'Self-Regulated Learning': {  // Self-Regulated Learning
    'explore': {  // Explore a New Topic
      level1Completed: false,
      level2Unlocked: false,
      level2Completed: false
    },
    'literature': {  // Conduct a Literature Review
      level1Completed: false,
      level2Unlocked: false,
      level2Completed: false
    }
  }
};

// Create the context
export const LevelProgressContext = createContext<{
  state: LevelState;
  dispatch: React.Dispatch<LevelAction>;
}>({
  state: initialState,
  dispatch: () => null
});

// Reducer function
const levelReducer = (state: LevelState, action: LevelAction): LevelState => {
  switch (action.type) {
    case 'COMPLETE_LEVEL_1':
      return {
        ...state,
        [action.topic]: {
          ...state[action.topic],
          [action.purpose]: {
            ...state[action.topic]?.[action.purpose],
            level1Completed: true,
            level2Unlocked: true
          }
        }
      };
    case 'UNLOCK_LEVEL_2':
      return {
        ...state,
        [action.topic]: {
          ...state[action.topic],
          [action.purpose]: {
            ...state[action.topic]?.[action.purpose],
            level2Unlocked: true
          }
        }
      };
    case 'COMPLETE_LEVEL_2':
      return {
        ...state,
        [action.topic]: {
          ...state[action.topic],
          [action.purpose]: {
            ...state[action.topic]?.[action.purpose],
            level2Completed: true
          }
        }
      };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
};

// Provider component
export const LevelProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(levelReducer, initialState);

  // Load progress from localStorage on mount
  useEffect(() => {
    const storedProgress = localStorage.getItem('levelProgress');
    if (storedProgress) {
      try {
        const parsedProgress = JSON.parse(storedProgress);
        if (parsedProgress && typeof parsedProgress === 'object') {
          // We've loaded the state, but we need to keep our initialState structure
          // in case we've added new topics or purposes
          Object.keys(parsedProgress).forEach(topic => {
            if (state[topic]) {
              Object.keys(parsedProgress[topic]).forEach(purpose => {
                if (state[topic][purpose]) {
                  if (parsedProgress[topic][purpose].level1Completed) {
                    dispatch({ type: 'COMPLETE_LEVEL_1', topic, purpose });
                  }
                  if (parsedProgress[topic][purpose].level2Unlocked) {
                    dispatch({ type: 'UNLOCK_LEVEL_2', topic, purpose });
                  }
                  if (parsedProgress[topic][purpose].level2Completed) {
                    dispatch({ type: 'COMPLETE_LEVEL_2', topic, purpose });
                  }
                }
              });
            }
          });
        }
      } catch (error) {
        console.error('Error parsing stored level progress:', error);
        // In case of error, continue with initialState
      }
    }
  }, []);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('levelProgress', JSON.stringify(state));
  }, [state]);

  return (
    <LevelProgressContext.Provider value={{ state, dispatch }}>
      {children}
    </LevelProgressContext.Provider>
  );
};
