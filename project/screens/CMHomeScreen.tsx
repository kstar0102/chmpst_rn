import React, { useState, useEffect, createRef } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  ScrollView,
  Image,
  TextInput,
  Keyboard,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CMNavigationProps from '../navigation/CMNavigationProps';
import CMCommonStyles from '../styles/CMCommonStyles';
import CMConstants from '../CMConstants';
import CMUtils from '../utils/CMUtils';
import CMRipple from '../components/CMRipple';
import CMGlobal from '../CMGlobal';
import CMFirebaseHelper from '../helper/CMFirebaseHelper';
import CMLatestScoreCell from '../components/CMLatestScoreCell';
import CMTopPlayerCell from '../components/CMTopPlayerCell';
import CMDropDownPicker from '../components/CMDropDownPicker';

type TopPlayerTimeframe = 'week' | 'month' | 'season';

const CMHomeScreen = ({ navigation, route }: CMNavigationProps) => {
  const themeMode = CMConstants.themeMode.light;
  const insets = useSafeAreaInsets();

  const [searchText, setSearchText] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const [latestScores, setLatestScores] = useState<{ [name: string]: any }[]>(
    [],
  );
  const [topPlayers, setTopPlayers] = useState<{ [name: string]: any }[]>([]);
  const [displayedScoresCount, setDisplayedScoresCount] = useState(2);
  const [displayedPlayersCount, setDisplayedPlayersCount] = useState(2);
  const [filteredLatestScores, setFilteredLatestScores] = useState<
    { [name: string]: any }[]
  >([]);
  const [topPlayersTimeframe, setTopPlayersTimeframe] =
    useState<TopPlayerTimeframe>('week');
  const [topPlayersDropdownOpen, setTopPlayersDropdownOpen] =
    useState<boolean>(false);
  const [topPlayersDropdownItems, setTopPlayersDropdownItems] = useState<
    { label: string; value: TopPlayerTimeframe }[]
  >([
    { label: 'This Week', value: 'week' },
    { label: 'This Month', value: 'month' },
    { label: 'This Season', value: 'season' },
  ]);

  const loadLatestScores = () => {
    CMFirebaseHelper.getAllMatchesWithScores(
      (response: { [name: string]: any }) => {
        if (response.isSuccess) {
          setLatestScores(response.value);
        }
      },
    );
  };

  const loadTopPlayers = (timeframe: TopPlayerTimeframe) => {
    CMFirebaseHelper.getTopPlayers(
      10, // Get top 10 players
      timeframe,
      (response: { [name: string]: any }) => {
        if (response.isSuccess) {
          setTopPlayers(response.value);
        }
      },
    );
  };

  useEffect(() => {
    loadLatestScores();
  }, []);

  useEffect(() => {
    setDisplayedPlayersCount(2);
    loadTopPlayers(topPlayersTimeframe);
  }, [topPlayersTimeframe]);

  useEffect(() => {
    // Filter scores based on search and displayed count
    if (isSearching) {
      const word = searchText.toLowerCase();
      if (word.trim().length == 0) {
        setFilteredLatestScores(latestScores.slice(0, displayedScoresCount));
      } else {
        const filtered = latestScores.filter((item: { [name: string]: any }) => {
          return (
            item.name?.toLowerCase().includes(word) ||
            item.location?.toLowerCase().includes(word)
          );
        });
        setFilteredLatestScores(filtered.slice(0, displayedScoresCount));
      }
    } else {
      setFilteredLatestScores(latestScores.slice(0, displayedScoresCount));
    }
  }, [latestScores, displayedScoresCount, searchText, isSearching]);

  return (
    <SafeAreaView style={CMCommonStyles.bodyMain(themeMode)}>
      <View
        style={{
          height: CMConstants.height.navBar,
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'row',
          marginTop: CMUtils.isAndroid ? insets.top : 0,
          marginHorizontal: CMConstants.space.normal,
        }}
      >
        {!isSearching ? (
          <>
            <Image
              style={{
                width: '100%',
                height: 50,
              }}
              source={require('../../assets/images/logo.png')}
              resizeMode="contain"
            />
            <CMRipple
              containerStyle={{
                ...CMCommonStyles.circle(CMConstants.height.iconBig),
                position: 'absolute',
                justifyContent: 'center',
                alignItems: 'center',
                right: 0,
              }}
              onPress={() => {
                setIsSearching(true);
              }}
            >
              <Ionicons
                name={'search-outline'}
                size={CMConstants.height.icon}
                color={CMConstants.color.black}
              />
            </CMRipple>
          </>
        ) : (
          <>
            <TextInput
              style={{
                ...CMCommonStyles.textInput(themeMode),
                borderRadius: CMConstants.height.textInput / 2,
                paddingHorizontal: CMConstants.space.small,
                flex: 1,
              }}
              defaultValue={searchText}
              onChangeText={text => setSearchText(text)}
              placeholder="Search"
              placeholderTextColor={CMConstants.color.grey}
              keyboardType="default"
              onSubmitEditing={Keyboard.dismiss}
              blurOnSubmit={false}
              underlineColorAndroid="#f000"
              returnKeyType="done"
            />
            <CMRipple
              containerStyle={{
                ...CMCommonStyles.circle(CMConstants.height.iconBig),
                position: 'absolute',
                justifyContent: 'center',
                alignItems: 'center',
                right: CMConstants.space.smallEx,
              }}
              onPress={() => {
                setIsSearching(false);
              }}
            >
              <Ionicons
                name={'close-circle-outline'}
                size={CMConstants.height.icon}
                color={CMConstants.color.black}
              />
            </CMRipple>
          </>
        )}
      </View>
      <ScrollView
        style={{ flex: 1, marginHorizontal: CMConstants.space.normal }}
      >
        <View style={{ paddingBottom: CMConstants.space.smallEx }}>
          {/* Latest Scores Section */}
          <View
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              marginTop: CMConstants.space.small,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>Latest Scores</Text>
          </View>
          {filteredLatestScores.length > 0 ? (
            <View style={{ marginTop: CMConstants.space.smallEx }}>
              {filteredLatestScores.map((item: { [name: string]: any }, index: number) => (
                <CMLatestScoreCell
                  key={item.id || index}
                  match={item}
                  onPress={() => {
                    navigation.navigate(CMConstants.screenName.scoreboard, {
                      match: item,
                    });
                  }}
                />
              ))}
              {(latestScores.length > displayedScoresCount || displayedScoresCount > 2) && (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'flex-end',
                    marginTop: CMConstants.space.small,
                  }}
                >
                  {displayedScoresCount > 2 && (
                    <CMRipple
                      containerStyle={{
                        paddingHorizontal: CMConstants.space.normal,
                        paddingVertical: CMConstants.space.smallEx,
                        marginRight: CMConstants.space.smallEx,
                      }}
                      onPress={() => {
                        // Show less - reduce by 4 or go back to 2
                        const newCount = Math.max(2, displayedScoresCount - 4);
                        setDisplayedScoresCount(newCount);
                      }}
                    >
                      <Text
                        style={{
                          ...CMCommonStyles.textSmall(themeMode),
                          color: CMConstants.color.denim,
                        }}
                      >
                        Show Less
                      </Text>
                    </CMRipple>
                  )}
                  {latestScores.length > displayedScoresCount && (
                    <CMRipple
                      containerStyle={{
                        paddingHorizontal: CMConstants.space.normal,
                        paddingVertical: CMConstants.space.smallEx,
                      }}
                      onPress={() => {
                        // Show more - add 4 more
                        const newCount = Math.min(
                          displayedScoresCount + 4,
                          latestScores.length,
                        );
                        setDisplayedScoresCount(newCount);
                      }}
                    >
                      <Text
                        style={{
                          ...CMCommonStyles.textSmall(themeMode),
                          color: CMConstants.color.denim,
                        }}
                      >
                        Show More
                      </Text>
                    </CMRipple>
                  )}
                </View>
              )}
            </View>
          ) : (
            <Text
              style={{
                ...CMCommonStyles.textSmall(themeMode),
                marginTop: CMConstants.space.small,
              }}
            >
              No recent scores available at the moment.
            </Text>
          )}

          {/* Top Players Section */}
          <View
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              marginTop: CMConstants.space.normal,
              justifyContent: 'space-between',
              zIndex: topPlayersDropdownOpen ? 20 : 0,
              marginBottom: CMConstants.space.small,
            }}
          >
            <Text style={CMCommonStyles.label(themeMode)}>Top Players</Text>
            <View style={{ width: 140, height: 30 }}>
              <CMDropDownPicker
                themeMode={themeMode}
                isOpened={topPlayersDropdownOpen}
                open={topPlayersDropdownOpen}
                value={topPlayersTimeframe}
                items={topPlayersDropdownItems}
                setOpen={(open: boolean) => setTopPlayersDropdownOpen(open)}
                setValue={(callbackValue: any) => {
                  const nextValue =
                    typeof callbackValue === 'function'
                      ? callbackValue(topPlayersTimeframe)
                      : callbackValue;
                  if (nextValue) {
                    setTopPlayersTimeframe(nextValue as TopPlayerTimeframe);
                    setTopPlayersDropdownOpen(false);
                  }
                }}
                setItems={setTopPlayersDropdownItems}
                defaultContainerStyle={{
                  zIndex: topPlayersDropdownOpen ? 20 : 0,
                  height: 30,
                }}
                defaultStyle={{
                  borderRadius: CMConstants.radius.normal,
                  borderWidth: 1.5,
                  height: 28,
                  minHeight: 28,
                  paddingHorizontal: CMConstants.space.smallEx,
                  paddingVertical: 0,
                  backgroundColor: CMConstants.color.white,
                  borderColor: CMConstants.color.lightGrey,
                  shadowColor: CMConstants.color.black,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3,
                }}
                defaultDropDownContainerStyle={{
                  borderRadius: CMConstants.radius.normal,
                  borderWidth: 1.5,
                  borderColor: CMConstants.color.lightGrey,
                  shadowColor: CMConstants.color.black,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.15,
                  shadowRadius: 8,
                  elevation: 5,
                  marginTop: 4,
                }}
                fontSize={CMConstants.fontSize.small}
              />
            </View>
          </View>
          {topPlayers.length > 0 ? (
            <View style={{ marginTop: CMConstants.space.small }}>
              {topPlayers
                .slice(0, displayedPlayersCount)
                .map((playerStat: { [name: string]: any }, index: number) => (
                  <CMTopPlayerCell
                    key={playerStat.playerId || index}
                    playerStat={playerStat}
                    onPress={() => {
                      // Navigate to player details
                      // Use player object if available, otherwise create minimal player from playerId
                      if (playerStat.playerId) {
                        const playerToNavigate = playerStat.player || {
                          id: playerStat.playerId,
                          teamId: playerStat.teamId,
                        };
                        navigation.navigate(CMConstants.screenName.playerDetails, {
                          player: playerToNavigate,
                        });
                      }
                    }}
                  />
                ))}
              {(topPlayers.length > displayedPlayersCount || displayedPlayersCount > 2) && (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'flex-end',
                    marginTop: CMConstants.space.small,
                  }}
                >
                  {displayedPlayersCount > 2 && (
                    <CMRipple
                      containerStyle={{
                        paddingHorizontal: CMConstants.space.normal,
                        paddingVertical: CMConstants.space.smallEx,
                        marginRight: CMConstants.space.smallEx,
                      }}
                      onPress={() => {
                        // Show less - reduce by 4 or go back to 2
                        const newCount = Math.max(2, displayedPlayersCount - 4);
                        setDisplayedPlayersCount(newCount);
                      }}
                    >
                      <Text
                        style={{
                          ...CMCommonStyles.textSmall(themeMode),
                          color: CMConstants.color.denim,
                        }}
                      >
                        Show Less
                      </Text>
                    </CMRipple>
                  )}
                  {topPlayers.length > displayedPlayersCount && (
                    <CMRipple
                      containerStyle={{
                        paddingHorizontal: CMConstants.space.normal,
                        paddingVertical: CMConstants.space.smallEx,
                      }}
                      onPress={() => {
                        // Show more - add 4 more
                        const newCount = Math.min(
                          displayedPlayersCount + 4,
                          topPlayers.length,
                        );
                        setDisplayedPlayersCount(newCount);
                      }}
                    >
                      <Text
                        style={{
                          ...CMCommonStyles.textSmall(themeMode),
                          color: CMConstants.color.denim,
                        }}
                      >
                        Show More
                      </Text>
                    </CMRipple>
                  )}
                </View>
              )}
            </View>
          ) : (
            <Text
              style={{
                ...CMCommonStyles.textSmall(themeMode),
                marginTop: CMConstants.space.small,
              }}
            >
              No player statistics available at the moment.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = {
  upcomingEvents: {
    flexGrow: 0,
    marginTop: CMConstants.space.smallEx,
  },
};

export default CMHomeScreen;

