#![cfg(test)]
extern crate std;

use super::*;
use soroban_sdk::{
    testutils::{Address as _, AuthorizedFunction, AuthorizedInvocation},
    Env, IntoVal, String, Symbol,
};

fn publish_sample_song(
    env: &Env,
    client: &RhittaMusicContractClient,
    artist: &Address,
    id: &str,
    title: &str,
) {
    client.publish_song(
        artist,
        &String::from_str(env, id),
        &String::from_str(env, title),
        &String::from_str(env, "Stella"),
        &String::from_str(env, "https://example.com/cover.jpg"),
        &String::from_str(env, "https://example.com/audio.mp3"),
        &String::from_str(env, "Electronic"),
        &180,
        &10_000_000,
    );
}

#[test]
fn test_publish_and_play() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(RhittaMusicContract, ());
    let client = RhittaMusicContractClient::new(&env, &contract_id);

    let admin = Address::generate(&env);
    client.init(&admin);

    let artist = Address::generate(&env);
    let song_id = String::from_str(&env, "track-1");
    let title = String::from_str(&env, "Cosmic Melody");
    let artist_name = String::from_str(&env, "Stella");
    let cover_art = String::from_str(&env, "https://example.com/cover.jpg");
    let audio_url = String::from_str(&env, "https://example.com/audio.mp3");
    let genre = String::from_str(&env, "Electronic");

    client.publish_song(
        &artist,
        &song_id,
        &title,
        &artist_name,
        &cover_art,
        &audio_url,
        &genre,
        &180,
        &10_000_000,
    );

    assert_eq!(client.get_song_count(), 1);

    let fetched = client.get_song(&song_id).unwrap();
    assert_eq!(fetched.title, title);
    assert_eq!(fetched.artist, artist);
    assert_eq!(fetched.play_count, 0);

    let by_index = client.get_song_by_index(&0).unwrap();
    assert_eq!(by_index, fetched);

    let new_count = client.record_play(&song_id);
    assert_eq!(new_count, 1);

    let second_count = client.record_play(&song_id);
    assert_eq!(second_count, 2);

    let updated = client.get_song(&song_id).unwrap();
    assert_eq!(updated.play_count, 2);
}

#[test]
#[should_panic(expected = "already initialized")]
fn test_double_init_panics() {
    let env = Env::default();
    let contract_id = env.register(RhittaMusicContract, ());
    let client = RhittaMusicContractClient::new(&env, &contract_id);

    let admin = Address::generate(&env);
    client.init(&admin);
    client.init(&admin);
}

#[test]
#[should_panic(expected = "song with this id already exists")]
fn test_duplicate_song_id_panics() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(RhittaMusicContract, ());
    let client = RhittaMusicContractClient::new(&env, &contract_id);

    client.init(&Address::generate(&env));
    let artist = Address::generate(&env);

    publish_sample_song(&env, &client, &artist, "dup-track", "First Upload");
    publish_sample_song(&env, &client, &artist, "dup-track", "Duplicate Upload");
}

#[test]
#[should_panic(expected = "song not found")]
fn test_record_play_missing_song_panics() {
    let env = Env::default();
    let contract_id = env.register(RhittaMusicContract, ());
    let client = RhittaMusicContractClient::new(&env, &contract_id);

    client.init(&Address::generate(&env));
    client.record_play(&String::from_str(&env, "nonexistent"));
}

#[test]
fn test_get_missing_song_and_out_of_bounds_index() {
    let env = Env::default();
    let contract_id = env.register(RhittaMusicContract, ());
    let client = RhittaMusicContractClient::new(&env, &contract_id);

    client.init(&Address::generate(&env));
    assert_eq!(client.get_song_count(), 0);
    assert!(client
        .get_song(&String::from_str(&env, "unknown"))
        .is_none());
    assert!(client.get_song_by_index(&0).is_none());
    assert!(client.get_song_by_index(&99).is_none());
}

#[test]
fn test_multiple_songs_indexing() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(RhittaMusicContract, ());
    let client = RhittaMusicContractClient::new(&env, &contract_id);

    client.init(&Address::generate(&env));

    let artist_a = Address::generate(&env);
    let artist_b = Address::generate(&env);

    publish_sample_song(&env, &client, &artist_a, "track-a", "Solar Drift");
    publish_sample_song(&env, &client, &artist_b, "track-b", "Lumen Wave");

    assert_eq!(client.get_song_count(), 2);
    assert_eq!(
        client.get_song_by_index(&0).unwrap().id,
        String::from_str(&env, "track-a")
    );
    assert_eq!(
        client.get_song_by_index(&1).unwrap().id,
        String::from_str(&env, "track-b")
    );
    assert!(client.get_song_by_index(&2).is_none());
}

#[test]
fn test_publish_song_requires_artist_auth() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(RhittaMusicContract, ());
    let client = RhittaMusicContractClient::new(&env, &contract_id);

    client.init(&Address::generate(&env));
    let artist = Address::generate(&env);

    let id = String::from_str(&env, "auth-track");
    let title = String::from_str(&env, "Auth Track");
    let artist_name = String::from_str(&env, "Stella");
    let cover_art = String::from_str(&env, "https://example.com/cover.jpg");
    let audio_url = String::from_str(&env, "https://example.com/audio.mp3");
    let genre = String::from_str(&env, "Ambient");

    client.publish_song(
        &artist,
        &id,
        &title,
        &artist_name,
        &cover_art,
        &audio_url,
        &genre,
        &210,
        &5_000_000,
    );

    assert_eq!(
        env.auths(),
        [(
            artist.clone(),
            AuthorizedInvocation {
                function: AuthorizedFunction::Contract((
                    contract_id.clone(),
                    Symbol::new(&env, "publish_song"),
                    (
                        artist,
                        id,
                        title,
                        artist_name,
                        cover_art,
                        audio_url,
                        genre,
                        210u32,
                        5_000_000i128,
                    )
                        .into_val(&env),
                )),
                sub_invocations: std::vec![],
            }
        )]
    );
}
