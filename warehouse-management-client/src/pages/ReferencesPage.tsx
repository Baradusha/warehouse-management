import React, { useState } from "react";
import { Box, Typography, Tabs, Tab, Paper } from "@mui/material";
import ResourcesTab from "../components/References/ResourcesTab";
import UnitsOfMeasureTab from "../components/References/UnitsOfMeasureTab";
import ClientsTab from "../components/References/ClientsTab";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const ReferencesPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Справочники
      </Typography>

      <Paper sx={{ width: "100%" }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="справочники"
        >
          <Tab label="Ресурсы" />
          <Tab label="Единицы измерения" />
          <Tab label="Клиенты" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <ResourcesTab />
        </TabPanel>
        <TabPanel value={tabValue} index={1}>
          <UnitsOfMeasureTab />
        </TabPanel>
        <TabPanel value={tabValue} index={2}>
          <ClientsTab />
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default ReferencesPage;
