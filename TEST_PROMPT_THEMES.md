# Testing Prompt Theme Updates

## How to Test the Prompt Theme Feature

1. **Start the Application**
   - The app should already be running with `npm run dev`
   - Open the Spectral Terminal window

2. **Open a Terminal Tab**
   - You should see the default prompt with the current theme

3. **Open Settings**
   - Click the Settings button in the tab bar (gear icon)
   - Or use Ctrl+, (Cmd+, on Mac)

4. **Navigate to Prompt Tab**
   - Click on "Prompt" in the left sidebar

5. **Test Different Themes**
   - Try selecting different prompt themes:
     - **Powerlevel10k Classic** - Colored segments with icons
     - **Powerlevel10k Rainbow** - Colorful theme with multiple colors
     - **Powerlevel10k Minimal** - Clean, minimal prompt
     - **Powerlevel10k Lean** - Two-line prompt
     - **Pure** - Simple and elegant
     - **Starship** - Modern with git info
     - **Oh My Posh** - Windows Terminal style
     - **Agnoster** - Classic powerline theme
     - **Spaceship** - Two-line with time
     - **Default** - Simple prompt

6. **Verify Live Updates**
   - When you select a theme, the terminal prompt should update immediately
   - The prompt should show proper colors and formatting
   - Icons should appear if "Show Icons" is enabled

7. **Test with Multiple Tabs**
   - Open multiple terminal tabs
   - Change the prompt theme
   - All tabs should update simultaneously

8. **Test Prompt Options**
   - Toggle "Show Icons" on/off
   - Switch between "Single Line" and "Two Line" layouts
   - Changes should apply immediately

## Expected Behavior

✅ **Working Features:**
- Prompt themes are saved and persist between sessions
- Themes apply immediately when selected
- Git branch info shows when in a git repository
- Directory path updates as you navigate
- Icons show/hide based on settings
- All ANSI color codes render properly

## Known Limitations

- Some special characters may require Nerd Fonts (like MesloLGS NF) for proper display
- Git branch detection only works in actual git repositories
- Background effects (blur, CRT, etc.) are settings but not yet visually implemented
- Custom CSS doesn't affect terminal rendering yet

## Troubleshooting

If prompts don't update:
1. Try closing and reopening the terminal tab
2. Check the Developer Tools console (Ctrl+Shift+I) for errors
3. Restart the application

If colors look wrong:
1. Make sure your color scheme is compatible
2. Try a different theme
3. Check font settings - some fonts may not support all characters