import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CMConstants from '../CMConstants';
import CMRipple from './CMRipple';
import CMCommonStyles from '../styles/CMCommonStyles';
import CMProfileImage from './CMProfileImage';
import CMFirebaseHelper from '../helper/CMFirebaseHelper';

const CMTopPlayerCell = (props: any) => {
  const themeMode = CMConstants.themeMode.light;

  const { playerStat = {}, onPress } = props;

  const [team, setTeam] = useState<{ [name: string]: any }>({});

  useEffect(() => {
    // Load team
    if (playerStat.teamId) {
      CMFirebaseHelper.getTeams(
        [playerStat.teamId],
        (response: { [name: string]: any }) => {
          if (response.isSuccess && response.value.length > 0) {
            setTeam(response.value[0] || {});
          }
        },
      );
    }
  }, [playerStat]);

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
        {/* Left: Player Avatar */}
        <View style={styles.logoContainer}>
          <CMProfileImage
            radius={60}
            imgURL={playerStat.player?.avatar}
            isUser={true}
            style={styles.avatarImage}
          />
        </View>

        {/* Middle: Player Info */}
        <View style={styles.playerInfo}>
          <View style={styles.playerHeader}>
            <Ionicons
              name={'person-outline'}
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
              {String(playerStat.player?.name || 'Player')}
            </Text>
          </View>
          <View style={styles.teamRow}>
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
              {String(team.name || 'Team')}
            </Text>
          </View>
        </View>

        {/* Right: Stats Table */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <Text style={styles.statHeader}>P</Text>
            <Text style={styles.statHeader}>A</Text>
            <Text style={styles.statHeader}>R</Text>
            <Text style={styles.statHeader}>B</Text>
            <Text style={styles.statHeader}>S</Text>
          </View>
          <View style={styles.statsRow}>
            <Text style={styles.statValue}>
              {String(playerStat.points || 0)}
            </Text>
            <Text style={styles.statValue}>
              {String(playerStat.assists || 0)}
            </Text>
            <Text style={styles.statValue}>
              {String(playerStat.rebounds || 0)}
            </Text>
            <Text style={styles.statValue}>
              {String(playerStat.blocks || 0)}
            </Text>
            <Text style={styles.statValue}>
              {String(playerStat.steals || 0)}
            </Text>
          </View>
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
    alignItems: 'center' as const,
  },
  logoContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden' as const,
    marginRight: CMConstants.space.small,
    backgroundColor: CMConstants.color.lightGrey,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  playerInfo: {
    flex: 1,
    marginRight: CMConstants.space.small,
  },
  playerHeader: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: CMConstants.space.smallEx / 2,
  },
  teamRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
  statsContainer: {
    alignItems: 'flex-end' as const,
  },
  statsRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    width: 120,
    marginBottom: CMConstants.space.smallEx / 2,
  },
  statHeader: {
    ...CMCommonStyles.textSmall(CMConstants.themeMode.light),
    fontWeight: 'bold' as const,
    width: 20,
    textAlign: 'center' as const,
  },
  statValue: {
    ...CMCommonStyles.textSmall(CMConstants.themeMode.light),
    width: 20,
    textAlign: 'center' as const,
  },
});

export default CMTopPlayerCell;

