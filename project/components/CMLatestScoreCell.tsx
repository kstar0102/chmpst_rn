import React, { useState, useEffect } from 'react';
import { View, Text, ViewStyle, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CMConstants from '../CMConstants';
import CMRipple from './CMRipple';
import CMCommonStyles from '../styles/CMCommonStyles';
import CMProgressiveImage from './CMProgressiveImage';
import CMFirebaseHelper from '../helper/CMFirebaseHelper';

const CMLatestScoreCell = (props: any) => {
  const themeMode = CMConstants.themeMode.light;

  const { match = {}, onPress } = props;

  const [teamA, setTeamA] = useState<{ [name: string]: any }>({});
  const [teamB, setTeamB] = useState<{ [name: string]: any }>({});
  const [league, setLeague] = useState<{ [name: string]: any }>({});
  const [topScorePlayer, setTopScorePlayer] = useState<{ [name: string]: any }>();

  useEffect(() => {
    // Load teams
    if (match.teamAId && match.teamBId) {
      CMFirebaseHelper.getTeams(
        [match.teamAId, match.teamBId],
        (response: { [name: string]: any }) => {
          if (response.isSuccess) {
            setTeamA(response.value[0] || {});
            setTeamB(response.value[1] || {});
          }
        },
      );
    }

    // Load league
    if (match.leagueId) {
      CMFirebaseHelper.getLeague(
        match.leagueId,
        (response: { [name: string]: any }) => {
          if (response.isSuccess) {
            setLeague(response.value || {});
          }
        },
      );
    }
  }, [match]);

  const getLocationString = () => {
    const location = match.location || '';
    return location;
  };

  return (
    <CMRipple
      containerStyle={styles.cell}
      onPress={() => {
        if (onPress) {
          onPress();
        }
      }}
    >
      <View style={styles.container}>
        {/* Left: League Logo */}
        <View style={styles.logoContainer}>
          <CMProgressiveImage
            style={styles.logo}
            imgURL={league.avatar}
          />
        </View>

        {/* Right: Match Details */}
        <View style={styles.content}>
          {/* Match Title with League Name and Location */}
          <Text
            style={{
              ...CMCommonStyles.textSmall(themeMode),
              marginBottom: CMConstants.space.smallEx,
            }}
            numberOfLines={2}
          >
            {String(teamA.name || 'Team A')} vs {String(teamB.name || 'Team B')} (
            <Text style={CMCommonStyles.textSmallBold(themeMode)}>
              {String(league.name || 'League')}
            </Text>
            {match.location ? ` - ${getLocationString()}` : null})
          </Text>

          {/* Team Scores */}
          <View style={styles.scoresContainer}>
            <View style={styles.teamScoreRow}>
              <Ionicons
                name={'image-outline'}
                size={16}
                color={CMConstants.color.grey}
                style={{ marginRight: 4 }}
              />
              <Text
                style={{
                  ...CMCommonStyles.textSmall(themeMode),
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {String(teamA.name || 'Team A')}
              </Text>
              <Text
                style={{
                  ...CMCommonStyles.textSmallBold(themeMode),
                  marginLeft: CMConstants.space.smallEx,
                }}
              >
                {String(match.teamAScore ?? 0)}
              </Text>
            </View>
            <View style={styles.teamScoreRow}>
              <Ionicons
                name={'image-outline'}
                size={16}
                color={CMConstants.color.grey}
                style={{ marginRight: 4 }}
              />
              <Text
                style={{
                  ...CMCommonStyles.textSmall(themeMode),
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {String(teamB.name || 'Team B')}
              </Text>
              <Text
                style={{
                  ...CMCommonStyles.textSmallBold(themeMode),
                  marginLeft: CMConstants.space.smallEx,
                }}
              >
                {String(match.teamBScore ?? 0)}
              </Text>
            </View>
          </View>

          {/* Top Scorer */}
          {topScorePlayer && match.topScore && (
            <View style={styles.topScorerContainer}>
              <Ionicons
                name={'person-outline'}
                size={16}
                color={CMConstants.color.grey}
                style={{ marginRight: 4 }}
              />
              <Text
                style={{
                  ...CMCommonStyles.textSmall(themeMode),
                }}
                numberOfLines={1}
              >
                {String(topScorePlayer.name || 'Player')}{' '}
                <Text
                  style={{
                    ...CMCommonStyles.textSmallBold(themeMode),
                    color: CMConstants.color.denim,
                  }}
                >
                  {String(match.topScore || 0)} pts
                </Text>
              </Text>
            </View>
          )}
        </View>
      </View>
    </CMRipple>
  );
};

const styles = StyleSheet.create({
  cell: {
    backgroundColor: CMConstants.color.lightGrey2,
    borderRadius: CMConstants.radius.normal,
    marginBottom: CMConstants.space.small,
    padding: CMConstants.space.small,
  },
  container: {
    flexDirection: 'row' as const,
    alignItems: 'flex-start' as const,
  },
  logoContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden' as const,
    marginRight: CMConstants.space.small,
    backgroundColor: CMConstants.color.lightGrey,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
  },
  scoresContainer: {
    marginTop: CMConstants.space.smallEx,
  },
  teamScoreRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: CMConstants.space.smallEx / 2,
  },
  topScorerContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginTop: CMConstants.space.smallEx,
    paddingTop: CMConstants.space.smallEx,
    borderTopWidth: 1,
    borderTopColor: CMConstants.color.lightGrey,
  },
});

export default CMLatestScoreCell;

