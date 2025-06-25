import React, { createContext, useReducer, useEffect } from 'react';

// Define the shape of our state
type ProgressState = {
  Title: boolean;
  Abstract: boolean;
  Methods: boolean;
  Conclusion: boolean;
};

// Define the actions for our reducer
type ProgressAction = 
  | { type: 'TOGGLE'; section: keyof ProgressState }
  | { type: 'RESET' };

// Initial state
const initialState: ProgressState = {
  Title: false,
  Abstract: false,
  Methods: false,
  Conclusion: false
};

// Create the context
export const ProgressContext = createContext<{
  state: ProgressState;
  dispatch: React.Dispatch<ProgressAction>;
}>({
  state: initialState,
  dispatch: () => null
});

// Reducer function
const progressReducer = (state: ProgressState, action: ProgressAction): ProgressState => {
  switch (action.type) {
    case 'TOGGLE':
      return {
        ...state,
        [action.section]: !state[action.section]
      };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
};

// Provider component
export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(progressReducer, initialState);

  useEffect(() => {
    const storedProgress = sessionStorage.getItem('progress');
    if (storedProgress) {
      dispatch({ type: 'RESET' });
      const parsedProgress = JSON.parse(storedProgress);
      Object.keys(parsedProgress).forEach((key) => {
        dispatch({ type: 'TOGGLE', section: key as keyof ProgressState });
      });
    }
  }, [dispatch]);

  useEffect(() => {
    sessionStorage.setItem('progress', JSON.stringify(state));
  }, [state]);

  return (
    <ProgressContext.Provider value={{ state, dispatch }}>
      {children}
    </ProgressContext.Provider>
  );
};
