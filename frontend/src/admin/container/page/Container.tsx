import { Box, CircularProgress, CssBaseline, ThemeProvider } from "@mui/material";
import AdminHome from "../../presentation/page/AdminHome";
import { theme } from "../../../presentation/theme/theme";
import useGenerateProps from "./useGenerateProps";

export const AdminHomeContainer = () => {
    const { isLoading, ...generatedProps } = useGenerateProps();
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            {isLoading ? (
                <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <AdminHome {...generatedProps} />
            )}
        </ThemeProvider>
    );
};

export default AdminHomeContainer;
