import React, { useState, useEffect } from 'react';
import { View, SafeAreaView, Text, Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CMNavigationProps from '../navigation/CMNavigationProps';
import CMCommonStyles from '../styles/CMCommonStyles';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CMRipple from '../components/CMRipple';
import CMConstants from '../CMConstants';
import CMLoadingDialog from '../dialog/CMLoadingDialog';
import { TextInput } from 'react-native-gesture-handler';
import CMFirebaseHelper from '../helper/CMFirebaseHelper';
import CMAlertDlgHelper from '../helper/CMAlertDlgHelper';
import CMUtils from '../utils/CMUtils';
import { getAuth } from '@react-native-firebase/auth';
import CMGlobal from '../CMGlobal';
import CMDropDownPicker from '../components/CMDropDownPicker';

const CMEditMatchScreen = ({ navigation, route }: CMNavigationProps) => {
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();

  const [name, setName] = useState(route.params.match?.name ?? '');
  const [dateTime, setDateTime] = useState(route.params.match?.dateTime ?? '');
  const [status, setStatus] = useState(
    route.params.match?.status ?? CMConstants.gameStatus.notStarted,
  );
  const [selectedLeague, setSelectedLeague] = useState(
    route.params.match?.leagueId ?? '',
  );
  const [selectedTeamA, setSelectedTeamA] = useState(
    route.params.match?.teamAId ?? '',
  );
  const [selectedTeamB, setSelectedTeamB] = useState(
    route.params.match?.teamBId ?? '',
  );

  const [leagues, setLeagues] = useState<{ [name: string]: any }[]>([]);
  const [teams, setTeams] = useState<{ [name: string]: any }[]>([]);
  const [leagueOpen, setLeagueOpen] = useState(false);
  const [teamAOpen, setTeamAOpen] = useState(false);
  const [teamBOpen, setTeamBOpen] = useState(false);

  const themeMode = CMConstants.themeMode.light;

  useEffect(() => {
    if (!route.params.isEdit) {
      navigation.setOptions({ title: 'Create Match' });
    }

    // Load user's leagues
    if (CMGlobal.user && CMGlobal.user.teamId) {
      CMFirebaseHelper.getLeagues(
        CMGlobal.user.teamId,
        (response: { [name: string]: any }) => {
          if (response.isSuccess) {
            setLeagues(response.value);
          }
        },
      );
    }
  }, []);

  useEffect(() => {
    // Load teams when league is selected
    if (selectedLeague) {
      const league = leagues.find(l => l.id === selectedLeague);
      if (league && league.teamsId) {
        CMFirebaseHelper.getTeams(
          league.teamsId,
          (response: { [name: string]: any }) => {
            if (response.isSuccess) {
              setTeams(response.value);
            }
          },
        );
      }
    }
  }, [selectedLeague, leagues]);

  const onBtnCreateMatch = () => {
    if (name.trim().length === 0) {
      CMAlertDlgHelper.showAlertWithOK('Please enter match name.');
      return;
    }
    if (!selectedLeague) {
      CMAlertDlgHelper.showAlertWithOK('Please select a league.');
      return;
    }
    if (!selectedTeamA || !selectedTeamB) {
      CMAlertDlgHelper.showAlertWithOK('Please select both teams.');
      return;
    }
    if (selectedTeamA === selectedTeamB) {
      CMAlertDlgHelper.showAlertWithOK('Please select different teams.');
      return;
    }

    const matchId = CMFirebaseHelper.getNewDocumentId('matches');
    const matchData = {
      id: matchId,
      name: name.trim(),
      dateTime: dateTime || new Date(),
      status: status,
      leagueId: selectedLeague,
      teamAId: selectedTeamA,
      teamBId: selectedTeamB,
      createdBy: getAuth().currentUser?.uid || '',
      createdAt: new Date(),
    };

    setLoading(true);
    CMFirebaseHelper.setMatch(
      matchId,
      matchData,
      (response: { [name: string]: any }) => {
        setLoading(false);
        if (response.isSuccess) {
          CMAlertDlgHelper.showAlertWithOK(response.value, () => {
            navigation.pop();
          });
        } else {
          CMAlertDlgHelper.showAlertWithOK(response.value);
        }
      },
    );
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case CMConstants.gameStatus.notStarted:
        return 'Not Started';
      case CMConstants.gameStatus.inProgress:
        return 'In Progress';
      case CMConstants.gameStatus.finished:
        return 'Finished';
      case CMConstants.gameStatus.paused:
        return 'Paused';
      default:
        return 'Not Started';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case CMConstants.gameStatus.notStarted:
        return CMConstants.color.grey;
      case CMConstants.gameStatus.inProgress:
        return CMConstants.color.denim;
      case CMConstants.gameStatus.finished:
        return CMConstants.color.fireBrick;
      case CMConstants.gameStatus.paused:
        return CMConstants.color.semiDarkGrey;
      default:
        return CMConstants.color.grey;
    }
  };

  return (
    <SafeAreaView style={CMCommonStyles.bodyMain(themeMode)}>
      <CMLoadingDialog visible={loading} />
      <KeyboardAwareScrollView
        style={{ marginBottom: insets.bottom }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={CMCommonStyles.body}
      >
        <View>
          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.smallEx,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>Match Name</Text>
          </View>
          <TextInput
            style={[CMCommonStyles.textInput(themeMode), { marginTop: 4 }]}
            defaultValue={name}
            onChangeText={text => setName(text)}
            placeholder="e.g., Team A vs Team B"
            placeholderTextColor={CMConstants.color.grey}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
            underlineColorAndroid="#f000"
            submitBehavior="submit"
          />

          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.smallEx,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>League</Text>
          </View>
          <CMDropDownPicker
            isOpened={leagueOpen}
            themeMode={themeMode}
            defaultStyle={CMCommonStyles.dropDownStyle}
            defaultDropDownContainerStyle={
              CMCommonStyles.dropDownContainerStyle
            }
            placeholder="Select League"
            open={leagueOpen}
            value={selectedLeague}
            items={leagues.map(league => ({
              label: league.name,
              value: league.id,
            }))}
            setOpen={setLeagueOpen}
            onSelectItem={(item: any) => {
              setSelectedLeague(item.value);
              setSelectedTeamA('');
              setSelectedTeamB('');
            }}
            setItems={setLeagues}
            onOpen={() => {
              setTeamAOpen(false);
              setTeamBOpen(false);
            }}
          />

          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.smallEx,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>
              Home Team (Team A)
            </Text>
          </View>
          <CMDropDownPicker
            isOpened={teamAOpen}
            themeMode={themeMode}
            defaultStyle={CMCommonStyles.dropDownStyle}
            defaultDropDownContainerStyle={
              CMCommonStyles.dropDownContainerStyle
            }
            placeholder="Select Home Team"
            open={teamAOpen}
            value={selectedTeamA}
            items={teams.map(team => ({
              label: team.name || `Team ${team.id}`,
              value: team.id,
            }))}
            setOpen={setTeamAOpen}
            onSelectItem={(item: any) => setSelectedTeamA(item.value)}
            setItems={setTeams}
            onOpen={() => {
              setLeagueOpen(false);
              setTeamBOpen(false);
            }}
          />

          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.smallEx,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>
              Away Team (Team B)
            </Text>
          </View>
          <CMDropDownPicker
            isOpened={teamBOpen}
            themeMode={themeMode}
            defaultStyle={CMCommonStyles.dropDownStyle}
            defaultDropDownContainerStyle={
              CMCommonStyles.dropDownContainerStyle
            }
            placeholder="Select Away Team"
            open={teamBOpen}
            value={selectedTeamB}
            items={teams.map(team => ({
              label: team.name || `Team ${team.id}`,
              value: team.id,
            }))}
            setOpen={setTeamBOpen}
            onSelectItem={(item: any) => setSelectedTeamB(item.value)}
            setItems={setTeams}
            onOpen={() => {
              setLeagueOpen(false);
              setTeamAOpen(false);
            }}
          />

          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.smallEx,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>Status</Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              marginTop: 4,
              gap: 10,
            }}
          >
            {CMConstants.gameStatus &&
              Object.values(CMConstants.gameStatus).map(statusValue => (
                <CMRipple
                  key={statusValue}
                  containerStyle={{
                    ...CMCommonStyles.buttonSecond,
                    backgroundColor:
                      status === statusValue
                        ? getStatusColor(statusValue)
                        : CMCommonStyles.buttonSecond.backgroundColor,
                    paddingHorizontal: 15,
                    paddingVertical: 8,
                  }}
                  onPress={() => setStatus(statusValue)}
                >
                  <Text
                    style={{
                      ...CMCommonStyles.buttonSecondText,
                      color:
                        status === statusValue
                          ? CMConstants.color.white
                          : CMCommonStyles.buttonSecondText.color,
                    }}
                  >
                    {getStatusLabel(statusValue)}
                  </Text>
                </CMRipple>
              ))}
          </View>

          <View
            style={{
              flexDirection: 'row',
              marginTop: CMConstants.space.normal,
            }}
          >
            <CMRipple
              containerStyle={{ ...CMCommonStyles.buttonMain, flex: 1 }}
              onPress={onBtnCreateMatch}
            >
              <Text style={CMCommonStyles.buttonMainText}>
                {route.params.isEdit ? 'Update Match' : 'Create Match'}
              </Text>
            </CMRipple>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default CMEditMatchScreen;
